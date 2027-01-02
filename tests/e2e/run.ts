/**
 * End-to-end checks against a production build.
 *   npm run build && npm run test:e2e
 * Needs a MySQL or MariaDB server in TEST_ADMIN_URL. The script creates and removes its own database,
 * starts its own web server and mail server, and never touches real data.
 */
import { execFileSync, spawn } from "node:child_process";
import { createECDH, randomBytes } from "node:crypto";
import fs from "node:fs";
import https from "node:https";
import { createRequire } from "node:module";
import net from "node:net";
import { chromium, type Browser, type Page } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { createConnection } from "mysql2/promise";

const adminUrl = process.env.TEST_ADMIN_URL ?? "mysql://dev:devlocal@127.0.0.1:3307/mysql";
const only = process.argv[2];
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- rows are only compared with expected values
type Row = Record<string, any>;
const id = `${process.pid}`;
const name = `sampurna_e2e_${id}`;
const url = new URL(adminUrl); url.pathname = `/${name}`;
const port = 3200 + (process.pid % 500), smtpPort = port + 1000;
const base = `http://localhost:${port}`;
const password = "first temporary phrase", newPassword = "monsoon over bengaluru";
const results: { group: string; test: string; ok: boolean; detail: string }[] = [];
const mail: string[] = [];
let mailDown = false;

/* A minimal mail server, so that sending, failure and retry are tested for real. */
const smtp = net.createServer((socket) => {
  let inData = false, body = "";
  if (mailDown) return void socket.destroy();
  socket.on("error", () => {});
  socket.write("220 test\r\n");
  socket.on("data", (chunk) => {
    const text = chunk.toString();
    if (inData) { body += text; if (body.endsWith("\r\n.\r\n")) { mail.push(body.replace(/=\r\n/g, "").replace(/=3D/g, "=")); body = ""; inData = false; socket.write("250 ok\r\n"); } return; }
    for (const line of text.split("\r\n").filter(Boolean)) {
      if (/^DATA/i.test(line)) { inData = true; socket.write("354 go\r\n"); }
      else if (/^QUIT/i.test(line)) { socket.write("221 bye\r\n"); socket.end(); }
      else socket.write("250 ok\r\n");
    }
  });
});

async function check(group: string, test: string, run: () => Promise<unknown>) {
  try { const r = await run(); if (r === false) throw new Error("condition not met"); results.push({ group, test, ok: true, detail: typeof r === "string" ? r : "" }); }
  catch (e) { if (process.env.E2E_SHOTS) for (const [i, c] of (browser?.contexts() ?? []).entries()) await c.pages()[0]?.screenshot({ path: `${process.env.E2E_SHOTS}/${test.replace(/\W+/g, "-").slice(0, 40)}-${i}.png`, fullPage: true }).catch(() => {}); results.push({ group, test, ok: false, detail: (e as Error).message.split("\n").slice(0, 3).join(" ").slice(0, 400) }); }
}
const equal = (a: unknown, b: unknown, what = "value") => { if (a !== b) throw new Error(`${what}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); return true; };
const until = async (what: string, f: () => Promise<boolean> | boolean, ms = 12000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await f()) return true; await new Promise((r) => setTimeout(r, 150)); } throw new Error(`Timed out: ${what}`); };

/* Stands in for Google's and Apple's alert services, and reads each alert as a phone would. */
const certs = fs.mkdtempSync("/tmp/e2e-push-"), pushPort = port + 2000;
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost", "-keyout", `${certs}/key.pem`, "-out", `${certs}/cert.pem`], { stdio: "ignore" });
const ece = createRequire(import.meta.url)("http_ece") as { decrypt: (body: Buffer, options: object) => Buffer };
const phone = createECDH("prime256v1"); phone.generateKeys(); const phoneAuth = randomBytes(16);
const alerts: { title: string; body: string; path: string; tag: string }[] = [];
let pushStatus = 201;
const pushServer = https.createServer({ key: fs.readFileSync(`${certs}/key.pem`), cert: fs.readFileSync(`${certs}/cert.pem`) }, (request, response) => {
  const parts: Buffer[] = [];
  request.on("data", (d) => parts.push(d)).on("end", () => {
    if (pushStatus === 201 && /^vapid t=.+, ?k=.+/.test(request.headers.authorization ?? "")) alerts.push(JSON.parse(ece.decrypt(Buffer.concat(parts), { version: "aes128gcm", privateKey: phone, authSecret: phoneAuth }).toString()));
    response.writeHead(pushStatus).end();
  });
});
await new Promise<void>((r) => pushServer.listen(pushPort, r));

const setup = await createConnection(adminUrl); await setup.query(`create database ${name}`);
await new Promise<void>((r) => smtp.listen(smtpPort, "127.0.0.1", r));
const env = { ...process.env, DATABASE_URL: url.href, DATABASE_SSL: "false", NEXT_PUBLIC_SITE_URL: base, APP_SECRET: "e2e-secret-e2e-secret-e2e-secret-e2e", AUTO_MIGRATE: "true", ADMIN_EMAIL: "owner@example.test", ADMIN_INITIAL_PASSWORD: password, SMTP_HOST: "127.0.0.1", SMTP_PORT: String(smtpPort), SMTP_USER: "", RESEND_API_KEY: "", LEADS_NOTIFY_TO: "team@example.test", CRON_SECRET: "e2e-cron", NODE_EXTRA_CA_CERTS: `${certs}/cert.pem`, NODE_ENV: "production" as const };
const server = spawn("node_modules/.bin/next", ["start", "-p", String(port)], { env, stdio: ["ignore", "pipe", "pipe"] });
let log = ""; server.stdout.on("data", (d) => (log += d)); server.stderr.on("data", (d) => (log += d));
const db = await createConnection({ uri: url.href, timezone: "Z", typeCast: (field, next) => { if (field.type === "TINY" && field.length === 1) { const v = field.string(); return v === null ? null : v === "1"; } if (field.type === "DATE") return field.string(); return next(); } });
let browser: Browser | undefined;
const one = async (q: string, v: unknown[] = []) => ((await db.query(q, v))[0] as Row[])[0];

try {
  await until("server start", async () => (await fetch(`${base}/api/health`).catch(() => null))?.ok ?? false, 30000);
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const fresh = async (options: object = {}) => { const c = await browser!.newContext({ viewport: { width: 1366, height: 850 }, ...options }); const p = await c.newPage(); p.setDefaultTimeout(10000); return p; };
  const contact = async (p: Page, scope: string, email: string) => {
    const f = p.locator(scope);
    await f.getByLabel("Full name").fill("Asha Test"); await f.getByLabel("Mobile number").fill("98765 43210"); await f.getByLabel("Email address").fill(email);
    await f.getByRole("checkbox").first().check(); return f;
  };
  const slugs = async (table: string) => ((await db.query(`select slug from ${table} where published${table === "articles" ? " and published_at <= utc_timestamp()" : ""}`))[0] as Row[]).map((r) => r.slug as string);

  /* ---------------------------------------------------------------- forms */
  const forms = async () => {
    await check("Forms", "Empty consultation form shows field errors and sends nothing", async () => {
      const p = await fresh(); const sent: string[] = []; p.on("request", (r) => { if (r.method() === "POST" && r.url().includes("/api/enquiries")) sent.push(r.url()); });
      await p.goto(`${base}/consultation`); await p.getByRole("button", { name: "Continue" }).click();
      await p.getByText("Enter your full name").waitFor(); await p.getByText("Please tick this box").waitFor(); await p.waitForTimeout(500);
      return equal(sent.length, 0, "enquiries sent");
    });
    await check("Forms", "Consultation: step 1 saves a partial lead, finishing completes the same lead", async () => {
      const p = await fresh(); await p.goto(`${base}/consultation?utm_source=e2e`); await p.waitForTimeout(2700);
      const f = await contact(p, "main form", "consult@example.test"); await f.getByLabel("Current city").fill("Mysuru"); await p.getByRole("button", { name: "Continue" }).click();
      await p.getByRole("heading", { name: /Your study plan/ }).waitFor();
      equal((await one("select complete from enquiries where email='consult@example.test'")).complete, false, "partial");
      await p.getByLabel("Study destination").selectOption({ index: 1 }); await p.getByLabel("Percentage or CGPA").fill("8.1"); await p.getByRole("button", { name: "Continue" }).click();
      await p.getByLabel("Approximate budget").selectOption({ index: 2 }); await p.getByLabel(/Anything else/).fill("<script>alert(1)</script> hello"); await p.getByRole("button", { name: "Request my consultation" }).click();
      await p.getByText("Your request is with our counsellors").waitFor();
      const rows = (await db.query("select * from enquiries where email='consult@example.test'"))[0] as Row[];
      equal(rows.length, 1, "rows"); equal(rows[0].complete, true); equal(rows[0].score, "8.1"); equal(rows[0].phone, "+919876543210"); equal(JSON.parse(rows[0].utm).utm_source, "e2e"); return rows[0].reference;
    });
    await check("Forms", "Popup opens from the header, closes with Escape, and submits", async () => {
      const p = await fresh(); await p.goto(base); await p.locator("header").getByRole("link", { name: "Book free consultation" }).click();
      await p.getByRole("dialog").waitFor(); await p.keyboard.press("Escape"); await p.getByRole("dialog").waitFor({ state: "hidden" });
      await p.locator("header").getByRole("link", { name: "Book free consultation" }).click(); await p.getByRole("dialog").getByLabel("Full name").waitFor(); await p.waitForTimeout(2700);
      const f = await contact(p, "dialog", "popup@example.test"); await f.getByLabel("Current city").fill("Hubli"); await f.getByRole("button", { name: "Continue" }).click(); await f.getByRole("heading", { name: /Your study plan/ }).waitFor(); return true;
    });
    for (const [kind, path, scope, button] of [["general", "/contact", "main form >> nth=0", "Send enquiry"], ["callback", "/contact", "main form >> nth=1", "Ask for a call"], ["country", "/destinations/germany", "main form", "Send enquiry"], ["course", "/courses/engineering", "main form", "Send enquiry"], ["scholarship", "/scholarships", "main form", "Send enquiry"], ["university", "/universities/e2e-university", "main form", "Send enquiry"]] as const)
      await check("Forms", `${kind} enquiry is stored`, async () => {
        if (kind === "university") { await db.query("insert ignore into universities (slug,name,country_id,city) select 'e2e-university','E2E University',id,'Testville' from countries limit 1 "); }
        const p = await fresh({ extraHTTPHeaders: { "x-forwarded-for": `10.0.0.${kind.length}` } }); await p.goto(base + path); await p.waitForTimeout(2700); const f = await contact(p, scope, `${kind}@example.test`); await f.getByRole("button", { name: button }).click(); await f.page().getByText("Thank you. We have your enquiry.").waitFor();
        return equal((await one("select kind from enquiries where email=?", [`${kind}@example.test`]))?.kind, kind, "kind");
      });
    await check("Newsletter", "Subscribe, confirm by email, repeat, unsubscribe, subscribe again", async () => {
      const p = await fresh(); const submit = async () => { await p.goto(base); const f = p.locator("main form").last(); await f.scrollIntoViewIfNeeded(); await p.waitForTimeout(2700); await f.getByLabel("Name", { exact: true }).fill("Ravi"); await f.getByLabel("Email address").fill("ravi@example.test"); await f.getByRole("checkbox").check(); await f.getByRole("button", { name: "Subscribe" }).click(); await p.getByText("Check your inbox").waitFor(); };
      await submit(); equal((await one("select status from subscribers where email='ravi@example.test'")).status, "pending");
      const token = (await one("select token from subscribers where email='ravi@example.test'")).token as string;
      await until("confirmation email", () => mail.some((m) => m.includes("Confirm subscription") && m.includes(token)));
      await p.goto(`${base}/newsletter/confirm?token=${token}`); equal((await one("select status from subscribers where email='ravi@example.test'")).status, "pending", "opening the link alone"); await p.getByRole("button", { name: "Confirm subscription" }).click(); await p.getByText("You are subscribed").waitFor(); equal((await one("select status from subscribers where email='ravi@example.test'")).status, "active");
      await submit(); equal((await one("select count(*) n from subscribers where email='ravi@example.test'")).n, 1, "no duplicate"); equal((await one("select status from subscribers where email='ravi@example.test'")).status, "active");
      await p.goto(`${base}/newsletter/unsubscribe?token=${token}`); await p.getByRole("button", { name: "Unsubscribe me" }).click(); await p.getByText("You are unsubscribed").waitFor(); equal((await one("select status from subscribers where email='ravi@example.test'")).status, "unsubscribed");
      await submit(); return equal((await one("select status from subscribers where email='ravi@example.test'")).status, "pending", "after subscribing again");
    });
    await check("Newsletter", "An invalid token is refused", async () => { const p = await fresh(); await p.goto(`${base}/newsletter/confirm?token=wrong`); await p.getByRole("button", { name: "Confirm subscription" }).click(); await p.getByText("no longer valid").waitFor(); });
    await check("Events", "Registration is stored, a repeat is not duplicated, and a full event refuses", async () => {
      await db.query("insert into events (slug,title,kind,starts_at,mode,meeting_url,capacity,published) values ('e2e-event','E2E Webinar','University webinar',utc_timestamp()+interval 5 day,'online','https://meet.example.test/x',1,true)");
      const reg = async (email: string) => { const p = await fresh(); await p.goto(`${base}/events/e2e-event`); equal((await p.content()).includes("meet.example.test"), false, "joining link is private"); await p.waitForTimeout(2700); await contact(p, "main form", email); await p.getByRole("button", { name: "Reserve my place" }).click(); return p; };
      const second = await fresh(); await second.goto(`${base}/events/e2e-event`);
      await (await reg("reg@example.test")).getByText("You are registered").waitFor();
      await second.waitForTimeout(500); await contact(second, "main form", "late@example.test"); await second.waitForTimeout(2000); await second.getByRole("button", { name: "Reserve my place" }).click(); await second.getByText("This event is full").waitFor();
      await until("joining email", () => mail.some((m) => m.includes("meet.example.test")));
      return equal((await one("select count(*) n from event_registrations")).n, 1, "registrations");
    });
    await check("Email", "Team alert and student reply are sent, and injected HTML is escaped", async () => { await until("emails", () => mail.some((m) => /To: team@/.test(m) && m.includes("Asha Test")) && mail.some((m) => /To: consult@/.test(m))); if (mail.some((m) => m.split("text/html")[1]?.includes("<script>alert"))) throw new Error("script survived in HTML"); });
    await check("Email", "When the mail server is down the lead is still saved, and the mail is retried", async () => {
      mailDown = true;
      const p = await fresh({ extraHTTPHeaders: { "x-forwarded-for": "10.0.1.1" } }); await p.goto(`${base}/contact`); await p.waitForTimeout(2700); const f = await contact(p, "main form >> nth=0", "outage@example.test"); await f.getByRole("button", { name: "Send enquiry" }).click(); await p.getByText("Thank you. We have your enquiry.").waitFor();
      equal(!!(await one("select 1 from enquiries where email='outage@example.test'")), true, "lead saved");
      await until("failure recorded", async () => !!(await one("select 1 from email_outbox where recipient='outage@example.test' and last_error is not null and status='queued'")));
      mailDown = false; await db.query("update email_outbox set next_attempt_at=utc_timestamp() where status='queued' and attempts>0");
      equal((await fetch(`${base}/api/cron/outbox`)).status, 401, "cron without secret"); equal((await fetch(`${base}/api/cron/outbox`, { headers: { authorization: "Bearer e2e-cron" } })).status, 200, "cron");
      return until("retry sent", () => mail.some((m) => /To: outage@/.test(m)));
    });
  };

  /* ------------------------------------------------------------- security */
  const security = async () => {
    const body = (o: object = {}) => JSON.stringify({ name: "Asha", email: "sec@example.test", phone: "9876543210", consent: true, kind: "general", submissionId: crypto.randomUUID(), startedAt: Date.now() - 9000, ...o });
    const post = (o: object = {}, headers: Record<string, string> = {}) => fetch(`${base}/api/enquiries`, { method: "POST", headers: { "Content-Type": "application/json", Origin: base, "x-forwarded-for": "10.9.9.1", ...headers }, body: body(o) });
    await check("Security", "Forms refuse other websites (CSRF)", async () => { equal((await post({}, { Origin: "https://evil.example" })).status, 403); return equal((await fetch(`${base}/api/enquiries`, { method: "POST", headers: { "Content-Type": "application/json" }, body: body() })).status, 403, "no origin"); });
    await check("Security", "Honeypot and instant submissions are refused", async () => { equal((await post({ website: "x" })).status, 400); equal((await post({ startedAt: Date.now() })).status, 400); return equal(!!(await one("select 1 from enquiries where email='sec@example.test'")), false, "stored"); });
    await check("Security", "SQL injection text is treated as text", async () => { equal((await post({ message: "'); drop table enquiries;--" }, { "x-forwarded-for": "10.9.9.2" })).status, 200); const r = await fetch(`${base}/universities?q=${encodeURIComponent("' or 1=1;--")}&country='&page=-5&maxFee=1e99&currency=GBP`); equal(r.status, 200); return !!(await one("select 1 from enquiries where message like '%drop table%'")); });
    await check("Security", "A finished lead cannot be overwritten with the same submission id", async () => { const submissionId = crypto.randomUUID(), h = { "x-forwarded-for": "10.9.9.3" }; await post({ submissionId, name: "First Person" }, h); await post({ submissionId, name: "Second Person" }, h); return equal((await one("select name from enquiries where submission_id=?", [submissionId])).name, "First Person"); });
    await check("Security", "Rate limit stops repeated submissions", async () => { const send = async () => (await post({}, { "x-forwarded-for": "10.9.9.4" })).status; let last = 0; for (let i = 0; i < 40; i++) last = await send(); equal(last, 200, "forty students on one network"); for (let i = 0; i < 81; i++) last = await send(); equal(last, 429); await db.query("delete from enquiries where email='sec@example.test'"); return true; });
    await check("Security", "Security headers and a nonce-based content policy are present", async () => { const r = await fetch(base); const csp = r.headers.get("content-security-policy") ?? ""; if (!/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/.test(csp) || /script-src[^;]*unsafe-inline/.test(csp)) throw new Error(csp); for (const h of ["strict-transport-security", "x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy"]) if (!r.headers.get(h)) throw new Error(`missing ${h}`); return equal(r.headers.get("x-powered-by"), null); });
    await check("Security", "Every admin page and export is closed to visitors", async () => { for (const p of ["", "/enquiries", "/enquiries/new", "/enquiries/1", "/phone", "/performance", "/calendar", "/content/universities", "/content/universities/new", "/subscribers", "/media", "/settings", "/team", "/account", "/system"]) { const r = await fetch(`${base}/admin${p}`, { redirect: "manual" }); if (r.status !== 307 || !r.headers.get("location")?.includes("/admin/login")) throw new Error(`/admin${p}: ${r.status}`); } for (const k of ["enquiries", "subscribers", "registrations?event=1"]) equal((await fetch(`${base}/admin/export/${k}`)).status, 403, k); });
  };

  /* ---------------------------------------------------------------- admin */
  const signIn = async (p: Page, email: string, pass: string) => { await p.goto(`${base}/admin/login`); await p.getByLabel("Email").fill(email); await p.getByLabel("Password").fill(pass); await p.getByRole("button", { name: "Sign in" }).click(); };
  const admin = async () => {
    const p = await fresh();
    await check("Admin", "Wrong password is refused", async () => { await signIn(p, "owner@example.test", "wrong password here"); await p.getByText("do not match").waitFor(); });
    await check("Admin", "First sign-in forces a new password", async () => { await signIn(p, "owner@example.test", password); await p.getByText("temporary password").waitFor(); await p.goto(`${base}/admin/enquiries`); equal(new URL(p.url()).pathname, "/admin/account", "redirect"); await p.getByLabel("Current password").fill(password); await p.getByLabel(/^New password(?! again)/).fill(newPassword); await p.getByLabel("New password again").fill(newPassword); await p.getByRole("button", { name: "Change password" }).click(); await p.getByText("Password changed").waitFor(); });
    await check("Admin", "Passwords and session tokens are stored only as hashes", async () => { const u = await one("select password_hash h from users"); equal(u.h.startsWith("scrypt$"), true); const c = (await p.context().cookies()).find((x) => x.name === "__Host-sp_session")!; equal(c.httpOnly && c.secure && c.sameSite === "Lax", true, "cookie flags"); return equal(!!(await one("select 1 from sessions where token_hash=?", [c.value])), false, "raw token"); });
    const eid = (await one("insert into enquiries (reference,submission_id,kind,name,email,phone,consent_text,destination) values ('SP-E2ETEST',uuid(),'general','=Lead Person','lead@example.test','+919800000001','x','Germany')"), await one("select id from enquiries where reference='SP-E2ETEST'")).id;
    await check("Leads", "Search, filter, status, assignment, follow-up, note", async () => {
      await p.goto(`${base}/admin/enquiries?q=SP-E2ETEST`); await p.getByRole("link", { name: "=Lead Person" }).click(); await p.getByLabel("Follow up on").waitFor();
      await p.getByLabel("Status").selectOption("qualified"); await p.getByLabel("Counsellor").first().selectOption({ label: "Owner" }); await p.getByLabel("Follow up on").fill("2027-01-05"); await p.getByRole("button", { name: "Save progress" }).click(); await p.getByText("Saved. Next follow-up: 5 January 2027").waitFor(); await p.getByText("New lead → Qualified").waitFor();
      await p.getByLabel("New note").fill("Called. Wants Berlin."); await p.getByRole("button", { name: "Add note" }).click(); await p.getByText("Called. Wants Berlin.", { exact: true }).last().waitFor();
      const r = await one("select status, assigned_to a, follow_up_on f from enquiries where id=?", [eid]); equal(r.status, "qualified"); equal(!!r.a, true); return equal(r.f, "2027-01-05");
    });
    await check("Leads", "All twelve statuses are accepted by the database", async () => equal((await one("select (length(column_type)-length(replace(column_type,',','')))+1 n from information_schema.columns where table_schema=database() and table_name='enquiries' and column_name='status'")).n, 12));
    await check("Leads", "Consultation scheduling uses Indian time and appears in the calendar", async () => { await db.query("update enquiries set status='new' where id=?", [eid]); await p.goto(`${base}/admin/enquiries/${eid}`); await p.getByLabel("Date and time (IST)").fill("2027-02-01T10:30"); await p.getByRole("button", { name: "Schedule consultation" }).click(); await p.getByText("1 Feb, 2027").first().waitFor(); equal((await one("select date_format(starts_at,'%H:%i') h from appointments")).h, "05:00"); equal((await one("select status from enquiries where id=?", [eid])).status, "counselling_scheduled"); await p.goto(`${base}/admin/calendar`); await p.getByText("=Lead Person").waitFor(); await p.getByRole("button", { name: "completed" }).click(); return until("status", async () => (await one("select status from appointments")).status === "completed"); });
    await check("Leads", "Completing a consultation moves the lead on and sets the next date", async () => { const r = await one("select status, counselled_at c, follow_up_on f from enquiries where id=?", [eid]); equal(r.status, "counselling_completed"); equal(!!r.c, true, "date"); return equal(!!r.f, true, "follow-up"); });
    await check("Leads", "A lost lead needs a reason, and sign-up counts towards the target", async () => {
      await p.goto(`${base}/admin/enquiries/${eid}`); await p.getByLabel("Status").selectOption("closed"); await p.getByRole("button", { name: "Save progress" }).click(); await p.getByText("Choose why this lead was lost").waitFor(); equal((await one("select status from enquiries where id=?", [eid])).status, "counselling_completed");
      await p.getByLabel(/^Signed up for our services on/).fill("2026-12-26"); await p.getByLabel(/^Expected income/).fill("1,50,000"); await p.getByRole("button", { name: "Save sign-up" }).click(); await p.getByText("Signed up for our services on 26 December 2026").waitFor(); equal((await one("select expected_inr n from enquiries where id=?", [eid])).n, 150000);
      await p.goto(`${base}/admin/performance?month=2027-01`); await p.getByText("of 100", { exact: true }).waitFor(); await p.getByLabel("Meta Ads").fill("35,000"); await p.getByRole("button", { name: "Save Jan 2027" }).click(); await p.getByText("Saved", { exact: true }).waitFor(); equal((await one("select value v from monthly_figures where metric='spend:meta_ads'")).v, 35000); return (await p.getByText("₹35,000").count()) > 0;
    });
    await check("Leads", "A UK May lead is marked, can be filtered, and travel is recorded apart from sign-up", async () => {
      const year = new Date().getMonth() > 0 ? new Date().getFullYear() + 1 : new Date().getFullYear();
      await db.query("update enquiries set destination='United Kingdom', intake=?, status='new', attempted_at=null, applied_at=null where id=?", [`May ${year}`, eid]);
      await p.goto(`${base}/admin/enquiries?intake=May+${year}`); await p.locator("tbody tr").getByText(/^(Call today|Offer September)$/).waitFor(); equal(await p.locator("tbody tr").count(), 1, "rows");
      await p.goto(`${base}/admin/enquiries/${eid}`); await p.getByLabel(/^Travelled on/).fill("2026-12-25"); await p.getByRole("button", { name: "Save sign-up" }).click(); await p.getByText("Add the sign-up date first").waitFor();
      await p.goto(`${base}/admin/enquiries/${eid}`); await p.getByLabel(/^Travelled on/).fill("2026-12-26"); await p.getByRole("button", { name: "Save sign-up" }).click(); await p.getByText("Travelled to study on 26 December 2026").waitFor(); equal((await one("select travelled_on d from enquiries where id=?", [eid])).d, "2026-12-26");
      await p.getByLabel("Wants to start").selectOption(`September ${year}`); await p.getByRole("button", { name: "Save progress" }).click(); await p.getByText(`Start month: May ${year} → September ${year}`).waitFor(); equal((await one("select intake i from enquiries where id=?", [eid])).i, `September ${year}`);
      await p.goto(`${base}/admin/performance`); return (await p.getByText("1 of 120", { exact: true }).count()) === 1;
    });
    await check("Leads", "Staff add a lead by hand, a repeated number is noticed, and one press logs a call", async () => {
      const fill = async () => { await p.goto(`${base}/admin/enquiries/new`); await p.getByLabel("Student's name").fill("Walk In"); await p.getByLabel("Mobile number").fill("98000 00077"); await p.getByLabel("Where they heard of us").selectOption("walk_in"); await p.getByLabel(/asked us to contact them/).check(); await p.getByRole("button", { name: "Add this lead" }).click(); };
      await fill(); await p.getByRole("heading", { name: "Walk In" }).waitFor(); await p.getByRole("button", { name: "Called, no answer" }).click(); await p.getByText("New lead → Contact attempted").waitFor(); const r = await one("select id, status, channel, attempted_at a, contacted_at c, follow_up_on f from enquiries where phone='+919800000077'"); equal(r.status, "contact_attempted"); equal(r.channel, "walk_in"); equal(!!r.a, true); equal(r.c, null);
      const wa = await p.getByRole("link", { name: /After a missed call/ }).getAttribute("href"); equal(wa?.startsWith("https://wa.me/919800000077?text="), true, "WhatsApp link");
      await fill(); await p.getByText("already saved for Walk In").waitFor(); return equal((await one("select count(*) n from enquiries where phone='+919800000077'")).n, 1, "leads");
    });
    await check("Leads", "A CSV upload adds and assigns leads, emails the counsellor once and never repeats a number", async () => {
      const csv = "full_name,whatsapp_number,email,when_would_you_like_to_start\nCsv One,p:+919800000171,csv1@example.test,May 2027\nCsv Two,98000 00172,,Still exploring\nCsv Bad,12,,\nCsv Two Again,9800000172,,\n";
      const upload = async () => { await p.goto(`${base}/admin/enquiries/import`); await p.getByLabel(/^CSV file/).setInputFiles({ name: "leads.csv", mimeType: "text/csv", buffer: Buffer.from(csv) }); await p.getByLabel(/asked us to contact them/).check(); await p.getByRole("button", { name: "Upload these leads" }).click(); };
      await upload(); await p.getByText(/^2 added for /).waitFor(); await p.getByText("Row 4, Csv Bad: the phone number is not valid.").waitFor(); await p.getByText("Row 5, Csv Two Again: skipped").waitFor();
      const r = await one("select count(*) n, count(assigned_to) a, min(channel) c, count(follow_up_on) f from enquiries where name like 'Csv %'"); equal([r.n, r.a, r.c, r.f].join(), "2,2,meta_ads,2");
      await until("email", () => mail.some((m) => m.includes("2 new leads for you")));
      await upload(); await p.getByText(/^Nobody was added/).waitFor(); equal((await one("select count(*) n from enquiries where name like 'Csv %'")).n, 2, "leads"); return equal((await one("select count(*) n from email_outbox where subject='2 new leads for you'")).n, 1, "emails");
    });
    await check("Automation", "Student emails follow the switches, consent, dates and unsubscribing, and never repeat", async () => {
      const add = (email: string, days: number, more = "") => db.query(`insert into enquiries (reference,submission_id,kind,name,email,phone,consent_text,destination,created_at,marketing_consent,status,complete) values (?,uuid(),'general','Seq Test',?,'+919800000099','x','Germany',utc_timestamp(3)-interval ? hour${more})`, [`SP-${email.slice(0, 6)}`, email, days * 24 + 1]);
      await add("follow@example.test", 2, ",false,'new',true"); await add("spoken@example.test", 2, ",false,'contacted',true"); await add("halfwa@example.test", 2, ",false,'new',false"); await add("agreed@example.test", 7, ",true,'contacted',true"); await add("optout@example.test", 7, ",true,'contacted',true"); await add("oldone@example.test", 20, ",false,'new',true");
      await db.query("insert into subscribers (email,name,status,token,consent_text) values ('optout@example.test','x','unsubscribed','tok-optout','x')");
      await db.query("update enquiries set follow_up_on=date(utc_timestamp()+interval 330 minute) where email='follow@example.test'");
      const run = async () => equal((await fetch(`${base}/api/cron/outbox`, { headers: { authorization: "Bearer e2e-cron" } })).status, 200, "cron"); const seq = async () => ((await db.query("select recipient r from email_outbox where dedupe_key like 'seq-%' order by recipient"))[0] as Row[]).map((x) => x.r).join();
      const hour = new Date(Date.now() + 19_800_000).getUTCHours(), open = hour >= 10 && hour < 18;
      await run(); equal(await seq(), "", "off by default"); equal(!!(await one("select 1 from email_outbox where dedupe_key like 'digest-%'")), open, "team reminder");
      await db.query("insert into settings (`key`,value) values ('automation','{\"dailyReminder\":true,\"enquiryFollowUp\":true,\"nurture\":true}')"); await run(); await run();
      equal(await seq(), open ? "agreed@example.test,follow@example.test" : "", "recipients"); await db.query("delete from settings where `key`='automation'"); if (!open) return "outside office hours, so nothing was sent";
      return until("unsubscribe link", () => mail.some((m) => /To: agreed@/.test(m) && m.includes("/newsletter/unsubscribe?token=")) && mail.some((m) => /To: follow@/.test(m) && !m.includes("unsubscribe")));
    });
    await check("Leads", "CSV export matches the filter and defuses formulas", async () => { const r = await p.request.get(`${base}/admin/export/enquiries?q=SP-E2ETEST`); equal(r.status(), 200); const text = await r.text(); equal(text.trim().split("\r\n").length, 2, "lines"); return text.includes(`"'=Lead Person"`); });
    await check("Content", "Add, publish, edit and delete a university, visible on the site at once", async () => {
      await p.goto(`${base}/admin/content/universities/new`); await p.getByLabel(/^Name/).first().fill("Added In Admin"); await p.getByLabel(/^Web address name/).fill("added-in-admin"); await p.getByLabel(/^Country/).selectOption({ index: 1 }); await p.getByLabel("Show on the website").check(); await p.getByRole("button", { name: "Save", exact: true }).click(); await p.getByText("Saved.", { exact: true }).waitFor();
      equal((await fetch(`${base}/universities/added-in-admin`)).status, 200, "public page");
      await p.getByLabel(/^City/).fill("Editville"); await p.getByRole("button", { name: "Save", exact: true }).click(); await p.getByText("The website shows the change now").waitFor(); equal((await (await fetch(`${base}/universities/added-in-admin`)).text()).includes("Editville"), true, "edit is live");
      await p.getByLabel(/^Relationship/).selectOption("partner"); await p.getByRole("button", { name: "Save", exact: true }).click(); await p.getByText("needs the date its agreement was verified").waitFor(); equal((await one("select relationship r from universities where slug='added-in-admin'")).r, "guidance", "partner blocked");
      await p.reload(); await p.getByLabel(/I want to delete/).check(); await p.getByRole("button", { name: "Delete permanently" }).click(); await p.getByText("Deleted.").waitFor(); return equal((await fetch(`${base}/universities/added-in-admin`)).status, 404, "after delete");
    });
    await check("Content", "Publish a guide with Markdown; scripts are not rendered", async () => { await p.goto(`${base}/admin/content/articles/new`); await p.getByLabel(/^Title/).fill("E2E guide"); await p.getByLabel(/^Web address name/).fill("e2e-guide"); await p.getByLabel(/^Category/).selectOption({ index: 1 }); await p.getByLabel(/^Article/).fill("## Heading\n\n<script>alert(1)</script>\n\n**bold** [x](javascript:alert(1))"); await p.getByLabel("Show on the website").check(); await p.getByRole("button", { name: "Save", exact: true }).click(); await p.getByText("Saved.", { exact: true }).waitFor(); const html = await (await fetch(`${base}/blog/e2e-guide`)).text(); equal(html.includes("<strong>bold</strong>"), true); return equal(/<script>alert|href="javascript/.test(html), false, "unsafe markup"); });
    await check("Content", "A real testimonial needs recorded permission", async () => { await p.goto(`${base}/admin/content/testimonials/new`); await p.getByLabel(/^Student name/).fill("Someone"); await p.getByLabel(/^Quote/).fill("Good"); await p.getByLabel("Show on the website").check(); await p.getByRole("button", { name: "Save", exact: true }).click(); await p.getByText("written permission before").waitFor(); return equal(await p.getByLabel(/^Quote/).inputValue(), "Good", "typed text kept"); });
    await check("Content", "Upload a photo: re-encoded, listed and served; other files refused", async () => { const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"); await p.goto(`${base}/admin/media`); await p.getByLabel("Image file").setInputFiles({ name: "a.png", mimeType: "image/png", buffer: png }); await p.getByRole("button", { name: "Upload" }).click(); await p.getByText("Uploaded.").waitFor(); const m = await one("select id from media"); const r = await fetch(`${base}/media/${m.id}`); equal(r.headers.get("content-type"), "image/webp"); await p.getByLabel("Image file").setInputFiles({ name: "b.png", mimeType: "image/png", buffer: Buffer.from("<svg onload=alert(1)>nope") }); await p.getByRole("button", { name: "Upload" }).click(); await p.getByText("could not be read").waitFor(); return equal((await one("select count(*) n from media")).n, 1); });
    await check("Settings", "Contact details change everywhere, and clearing WhatsApp hides the chat buttons", async () => {
      const page = async () => (await fetch(`${base}/contact`)).text(); const before = await page();
      for (const x of ["10 am to 6 pm", "+91 86183 34698", "+91 74834 37954", "wa.me/918618334698", "560097"]) equal(before.includes(x), true, x);
      const save = async () => { await p.getByRole("button", { name: "Save", exact: true }).first().click(); await p.getByText("The website shows the change now").waitFor(); };
      await p.goto(`${base}/admin/settings`); await p.getByLabel(/^Opening hours/).fill("Mon to Sat, 10 to 6"); await p.getByLabel(/^WhatsApp number/).fill(""); await save(); const after = await page();
      equal(after.includes("Mon to Sat, 10 to 6"), true, "hours"); equal(after.includes("wa.me/91"), false, "chat hidden");
      await p.reload(); await p.getByLabel(/^WhatsApp number/).fill("+91 86183 34698"); await save(); return (await page()).includes("wa.me/918618334698");
    });
    await check("Content", "Notices and promotions follow their dates and disappear by themselves", async () => {
      const add = async (title: string, type: string, until: string) => { await p.goto(`${base}/admin/content/banners/new`); await p.getByLabel(/^Text or heading/).fill(title); await p.getByLabel(/^Type/).selectOption(type); await p.getByLabel(/^Link \(?/).or(p.getByLabel("Link", { exact: true })).first().fill("/scholarships"); await p.getByLabel(/^Link text/).fill("See details"); if (until) await p.getByLabel(/^Show until/).fill(until); await p.getByLabel("Show on the website").check(); await p.getByRole("button", { name: "Save", exact: true }).click(); await p.getByText("Saved.", { exact: true }).waitFor(); };
      await add("E2E live notice", "notice", "2040-01-01T10:00"); await add("E2E old promotion", "promo", "2020-01-01T10:00"); await add("E2E new promotion", "promo", "");
      const html = await (await fetch(base)).text(); equal(html.includes("E2E live notice"), true, "notice"); equal(html.includes("E2E new promotion"), true, "promotion"); return equal(html.includes("E2E old promotion"), false, "finished promotion");
    });
    await check("Content", "Services and page text are edited without code", async () => {
      await p.goto(`${base}/admin/content/services`); await p.getByRole("link", { name: "Accommodation arrangements" }).click(); await p.getByLabel(/^Short summary/).fill("Rooms, changed by a test."); await p.getByRole("button", { name: "Save", exact: true }).click(); await p.getByText("The website shows the change now").waitFor();
      equal((await (await fetch(`${base}/services`)).text()).includes("Rooms, changed by a test."), true, "service");
      await p.goto(`${base}/admin/settings`); const form = p.locator("form", { has: p.getByLabel(/^Vision/) }); await form.getByLabel(/^Vision/).fill("A vision changed by a test."); await form.getByRole("button", { name: "Save", exact: true }).click(); await form.getByText("The website shows the change now").waitFor(); return (await (await fetch(`${base}/about`)).text()).includes("A vision changed by a test.");
    });
    await check("Content", "A legal page stays a draft while points are open", async () => { await p.goto(`${base}/admin/content/legal`); await p.getByRole("link", { name: "Privacy Policy" }).click(); await p.getByLabel(/A qualified lawyer has approved/).check(); await p.getByRole("button", { name: "Save", exact: true }).click(); await p.getByText("Settle this open point first").waitFor(); return equal(await p.getByRole("button", { name: "Delete permanently" }).count(), 0, "delete button"); });
    await check("Content", "The founder section appears only once it is switched on", async () => { equal((await (await fetch(`${base}/about`)).text()).includes('id="founder"'), false, "hidden by default"); await p.goto(`${base}/admin/settings`); const form = p.locator("form", { has: p.getByLabel(/^Biography/) }); await form.getByLabel(/^Name/).fill("Test Founder"); await form.getByLabel(/^Biography/).fill("Biography from a test."); await form.getByLabel(/^Photograph/).selectOption({ index: 1 }); await form.getByLabel(/Show the founder/).check(); await form.getByRole("button", { name: "Save", exact: true }).click(); await form.getByText("The website shows the change now").waitFor(); const html = await (await fetch(`${base}/about`)).text(); return html.includes("Test Founder"); });
    const add = async (n: string, role: string) => { await p.goto(`${base}/admin/team`); await p.getByLabel("Name", { exact: true }).fill(n); await p.getByLabel("Email", { exact: true }).fill(`${n}@example.test`); await p.locator("form", { hasText: "Create account" }).locator("select").selectOption(role); await p.getByRole("button", { name: "Create account" }).click(); const note = await p.getByText("Temporary password").textContent(); return note!.split(": ")[1].trim(); };
    for (const [role, allowed, denied] of [["counsellor", "/admin/enquiries", ["/admin/content/universities", "/admin/performance", "/admin/settings", "/admin/team", "/admin/system"]], ["editor", "/admin/content/universities", ["/admin/enquiries", "/admin/subscribers", "/admin/settings", "/admin/team"]]] as const)
      await check("Roles", `${role} sees only what the role allows`, async () => { const temp = await add(role, role); const q = await fresh({ extraHTTPHeaders: { "x-forwarded-for": `10.5.0.${role.length}` } }); await signIn(q, `${role}@example.test`, temp); await q.getByLabel("Current password").fill(temp); await q.getByLabel(/^New password(?! again)/).fill(newPassword); await q.getByLabel("New password again").fill(newPassword); await q.getByRole("button", { name: "Change password" }).click(); await q.getByText("Password changed").waitFor(); await q.goto(base + allowed); equal(new URL(q.url()).pathname, allowed); for (const d of denied) { await q.goto(base + d); equal(new URL(q.url()).pathname, "/admin", d); } return equal((await q.request.get(`${base}/admin/export/enquiries`)).status(), 403, "export"); });
    await check("Leads", "Erasure needs the reference and removes everything", async () => { await p.goto(`${base}/admin/enquiries/${eid}`); await p.getByLabel(/to confirm/).fill("wrong"); await p.getByRole("button", { name: "Erase permanently" }).click(); await p.getByRole("alert").filter({ hasText: "to confirm" }).waitFor(); await p.getByLabel(/to confirm/).fill("SP-E2ETEST"); await p.getByRole("button", { name: "Erase permanently" }).click(); await p.getByText("permanently erased").waitFor(); return equal((await one("select (select count(*) from enquiries where id=?) + (select count(*) from enquiry_notes where enquiry_id=?) n", [eid, eid])).n, 0); });
    await check("Staff app", "The dashboard installs as its own app, and the website does not change", async () => {
      await p.goto(`${base}/admin`); const href = await p.locator("link[rel=manifest]").getAttribute("href"); equal(href, "/staff/manifest.webmanifest", "manifest");
      const m = await (await fetch(base + href)).json(); equal(m.start_url, "/admin"); equal(m.display, "standalone"); for (const i of m.icons) equal((await fetch(base + i.src)).status, 200, i.src);
      equal((await fetch(`${base}/staff-sw.js`)).status, 200, "worker"); return equal((await (await fetch(base)).text()).includes('href="/manifest.webmanifest"'), true, "public manifest");
    });
    const waiting = (path: string) => alerts.filter((x) => x.path === path);
    await check("Staff app", "Alerts are switched on, a test arrives, and a new enquiry shows no contact details", async () => {
      const q = await p.context().newPage(); await q.setViewportSize({ width: 390, height: 844 });
      const keys = { p256dh: phone.getPublicKey().toString("base64url"), auth: phoneAuth.toString("base64url") };
      // Written as text, because the script runner adds helpers to functions that the page does not have. A test browser has no alert service of its own.
      await q.addInitScript(`Notification.requestPermission = async () => "granted"; PushManager.prototype.getSubscription = async () => null;
        PushManager.prototype.subscribe = async () => ({ toJSON: () => (${JSON.stringify({ endpoint: "https://fcm.googleapis.com/fcm/send/e2e", keys })}) });`);
      await q.goto(`${base}/admin`); await q.getByRole("link", { name: "Set up alerts on this phone" }).click(); await q.getByRole("button", { name: "Turn alerts on" }).click(); await q.getByText("Alerts are on for this device.").first().waitFor();
      equal((await one("select count(*) n from push_devices")).n, 1, "devices"); await db.query("update push_devices set endpoint=?", [`https://localhost:${pushPort}/phone`]);
      await q.getByRole("button", { name: "Send a test" }).click(); await until("test alert", () => alerts.some((x) => x.tag === "test"));
      const r = await fetch(`${base}/api/enquiries`, { method: "POST", headers: { "Content-Type": "application/json", Origin: base, "x-forwarded-for": "10.8.8.1" }, body: JSON.stringify({ name: "Meera Push", email: "push@example.test", phone: "9876500011", destination: "Germany", message: "private words", consent: true, kind: "general", submissionId: crypto.randomUUID(), startedAt: Date.now() - 9000 }) }); equal(r.status, 200, "enquiry");
      const lead = `/admin/enquiries/${(await one("select id from enquiries where email='push@example.test'")).id}`; await until("lead alert", () => waiting(lead).length > 0);
      const [a] = waiting(lead); equal(a.title, "New enquiry"); equal(a.body.startsWith("Meera, Germany"), true, a.body); equal(/Push|98765|example|private/.test(JSON.stringify(a)), false, "private details"); await q.close(); return a.body;
    });
    await check("Staff app", "An unfinished form and the day's follow-ups are announced once", async () => {
      await db.query("insert into enquiries (reference,submission_id,kind,name,email,phone,consent_text,complete,created_at) values ('SP-E2EPART',uuid(),'general','Left Early','part@example.test','+919800000009','x',false,utc_timestamp()-interval 30 minute)");
      const lead = `/admin/enquiries/${(await one("select id from enquiries where reference='SP-E2EPART'")).id}`;
      for (let i = 0; i < 2; i++) equal((await fetch(`${base}/api/cron/outbox`, { headers: { authorization: "Bearer e2e-cron" } })).status, 200, "cron");
      await until("unfinished alert", () => waiting(lead).length > 0); equal(waiting(lead).length, 1, "alerts"); return equal(waiting(lead)[0].title, "Enquiry started, not finished");
    });
    await check("Staff app", "An alert opened while signed out leads to the student after signing in, and never to another website", async () => {
      const q = await fresh({ extraHTTPHeaders: { "x-forwarded-for": "10.8.8.2" } }); await q.goto(`${base}/admin/enquiries/${eid}`); equal(new URL(q.url()).searchParams.get("next"), `/admin/enquiries/${eid}`);
      await q.getByLabel("Email").fill("owner@example.test"); await q.getByLabel("Password").fill(newPassword); await q.getByRole("button", { name: "Sign in" }).click(); await q.waitForURL(`**/admin/enquiries/${eid}`);
      await q.goto(`${base}/admin/login?next=${encodeURIComponent("//evil.example/admin")}`); return equal(q.url(), `${base}/admin`, "outside address");
    });
    await check("Staff app", "A phone that no longer exists is forgotten", async () => {
      pushStatus = 410; await p.goto(`${base}/admin/phone`); await p.getByRole("button", { name: "Send a test" }).click(); await until("device removed", async () => !(await one("select 1 from push_devices"))); pushStatus = 201; return true;
    });
    await check("Admin", "Every admin page opens without an error", async () => { for (const x of ["", "/enquiries", "/enquiries?due=1", "/performance", "/calendar", "/subscribers", "/media", "/settings", "/team", "/account", "/phone", "/system", "/content/legal", ...["universities", "programmes", "countries", "courses", "scholarships", "articles", "events", "testimonials", "services", "banners"].flatMap((k) => [`/content/${k}`, `/content/${k}/new`])]) { const r = await p.goto(`${base}/admin${x}`); equal(r!.status(), 200, x); } });
    await check("Admin", "Admin pages pass automated accessibility checks", async () => { const bad: string[] = []; for (const x of ["", "/enquiries", "/enquiries/new", "/phone", `/enquiries/${(await one("select id from enquiries where kind='staff'")).id}`, "/performance", "/settings", "/team", "/content/universities/new"]) { await p.goto(`${base}/admin${x}`); const r = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze(); bad.push(...r.violations.map((v) => `${x || "/"} ${v.id}: ${v.nodes[0].target}`)); } if (bad.length) throw new Error(bad.join("; ")); });
    await check("Admin", "Signing out ends the session", async () => { const cookies = await p.context().cookies(); await p.goto(`${base}/admin`); await p.getByRole("button", { name: "Sign out" }).last().click(); await p.waitForURL("**/admin/login"); const r = await fetch(`${base}/admin`, { redirect: "manual", headers: { cookie: cookies.map((c) => `${c.name}=${c.value}`).join("; ") } }); return equal(r.status, 307, "old cookie"); });
    await check("Security", "A forgotten password is reset by an email link that works once, and strangers learn nothing", async () => {
      const q = await fresh({ extraHTTPHeaders: { "x-forwarded-for": "10.7.7.8" } }); const chosen = "a fresh staff password";
      const ask = async (email: string) => { await q.goto(`${base}/admin/login`); await q.getByRole("link", { name: "Forgotten your password?" }).click(); await q.waitForURL("**/forgot"); await q.getByLabel("Email").fill(email); await q.getByRole("button", { name: "Email me a link" }).click(); return q.getByRole("status").innerText(); };
      const resets = () => mail.filter((m) => m.includes("Reset your staff password"));
      equal(await ask("nobody@example.test"), await ask("editor@example.test"), "same answer"); await until("reset email", () => resets().length > 0);
      equal(resets().length, 1, "emails"); equal(/^To: editor@example\.test/m.test(resets()[0]), true, "recipient"); equal((await one("select count(*) n from email_outbox where text like '%/admin/login/reset%'")).n, 0, "stored links");
      const link = resets()[0].match(/\/admin\/login\/reset\?token=[\w.-]+/)![0]; const [who, until_, signature] = link.split("token=")[1].split(".");
      for (const bad of ["", "x", `${who}.${Number(until_) + 60_000}.${signature}`, `1.${until_}.${signature}`]) { await q.goto(`${base}/admin/login/reset?token=${bad}`); await q.getByText("has been used or is too old").waitFor(); }
      const second = await q.context().newPage(); for (const x of [q, second]) { await x.goto(base + link); await x.getByLabel(/^New password(?! again)/).fill(chosen); await x.getByLabel("New password again").fill(chosen); }
      await q.getByRole("button", { name: "Save password" }).click(); await q.getByText("Password changed. Sign in").waitFor();
      await second.getByRole("button", { name: "Save password" }).click(); await second.getByText("has been used or is too old").waitFor();
      equal((await one("select count(*) n from sessions s join users u on u.id=s.user_id where u.email='editor@example.test'")).n, 0, "old sessions");
      await signIn(q, "editor@example.test", chosen); await q.waitForURL("**/admin");
    });
    await check("Admin", "A sign-in page left open during an update explains itself and reloads", async () => { const q = await fresh({ extraHTTPHeaders: { "x-forwarded-for": "10.7.7.9" } }); await q.goto(`${base}/admin/login`); await q.route("**/admin/login", (route) => { const h = route.request().headers(); return h["next-action"] ? route.continue({ headers: { ...h, "next-action": h["next-action"].replace(/^(..)..../, "$1beef") } }) : route.continue(); }); await signIn(q, "owner@example.test", "any words at all"); await q.getByRole("heading", { name: "The website was just updated" }).waitFor(); await q.getByRole("heading", { name: "Staff sign in" }).waitFor(); });
    await check("Security", "Repeated sign-in attempts are blocked", async () => { const q = await fresh({ extraHTTPHeaders: { "x-forwarded-for": "10.7.7.7" } }); for (let i = 0; i < 9; i++) { await signIn(q, "target@example.test", "guess guess guess"); await q.getByRole("alert").filter({ hasText: /match|Too many/ }).waitFor(); } await q.getByText("Too many attempts").waitFor(); });
  };

  /* ---------------------------------------------------------------- pages */
  const pages = async () => {
    await db.query("insert into events (slug,title,kind,summary,body,starts_at,mode,published) values ('e2e-open-day','E2E open day','University webinar','A test event that checks how an event page is drawn, described and listed.','Details.',utc_timestamp()+interval 9 day,'online',true)");
    await db.query("insert into testimonials (name,quote,permission_on_file,published) values ('With Permission','Shown.',true,true),('No Permission','Hidden words.',false,true)");
    const fixed = ["/", "/about", "/destinations", "/universities", "/courses", "/services", "/journey", "/scholarships", "/blog", "/events", "/student-stories", "/photo-credits", "/contact", "/consultation", "/study-abroad-consultants-bangalore", "/study-in-uk-consultants", "/study-in-germany-consultants", "/study-in-australia-consultants", ...["privacy-policy", "terms-and-conditions", "cookie-policy", "disclaimer", "refund-and-cancellation-policy", "data-protection-and-consent"].map((s) => `/legal/${s}`)];
    await check("Pages", "A post dated in the future stays hidden", async () => { await db.query("insert into articles (slug,title,category,excerpt,body,published,published_at) values ('e2e-future','Future post','Careers','Later.','Later.',true,utc_timestamp()+interval 1 day)"); return equal((await fetch(`${base}/blog/e2e-future`)).status, 404); });
    const all = [...fixed, ...(await slugs("countries")).map((s) => `/destinations/${s}`), ...["united-states", "germany", "singapore"].map((s) => `/destinations/${s}/universities`), ...(await slugs("courses")).map((s) => `/courses/${s}`), ...(await slugs("articles")).map((s) => `/blog/${s}`), ...(await slugs("universities")).map((s) => `/universities/${s}`), "/events/e2e-open-day"];
    const html = new Map<string, string>();
    await check("Pages", "Every public page answers 200", async () => { for (let i = 0; i < all.length; i += 8) await Promise.all(all.slice(i, i + 8).map(async (path) => { const r = await fetch(base + path); equal(r.status, 200, path); html.set(path, await r.text()); })); return `${all.length} pages`; });
    await check("Links", "Every internal link works", async () => { const links = new Set<string>(); for (const text of html.values()) for (const m of text.matchAll(/href="(\/[^"#]*)/g)) if (!m[1].startsWith("/_next")) links.add(m[1].replace(/&amp;/g, "&")); const list = [...links]; const bad: string[] = []; for (let i = 0; i < list.length; i += 8) await Promise.all(list.slice(i, i + 8).map(async (l) => { const r = await fetch(base + l); if (r.status >= 400) bad.push(`${l} ${r.status}`); })); if (bad.length) throw new Error(bad.join(", ")); return `${list.length} links`; });
    await check("SEO", "Each page has one h1, its own title, a description and a canonical address", async () => { const titles = new Map<string, string>(); const bad: string[] = []; for (const [path, text] of html) { const title = /<title>([^<]*)/.exec(text)?.[1] ?? ""; const d = /<meta name="description" content="([^"]*)/.exec(text)?.[1] ?? ""; const c = /<link rel="canonical" href="([^"]*)/.exec(text)?.[1] ?? ""; if ((text.match(/<h1[ >]/g) ?? []).length !== 1) bad.push(`${path} h1`); if (!title || titles.has(title)) bad.push(`${path} title duplicate of ${titles.get(title)}`); titles.set(title, path); if (d.length < 50 || d.length > 175) bad.push(`${path} description ${d.length}`); if (!c.endsWith(path === "/" ? "" : path)) bad.push(`${path} canonical ${c}`); } if (bad.length) throw new Error(bad.join("; ")); });
    await check("SEO", "Structured data parses, sitemap and robots are correct", async () => { for (const [path, text] of html) for (const m of text.matchAll(/<script type="application\/ld\+json"[^>]*>([^<]*)/g)) try { JSON.parse(m[1]); } catch { throw new Error(path); } const map = await (await fetch(`${base}/sitemap.xml`)).text(); equal(map.includes("/admin"), false); equal(map.includes("/destinations/canada"), true); return (await (await fetch(`${base}/robots.txt`)).text()).includes("Disallow: /admin"); });
    await check("Pages", "A story without recorded permission never appears", async () => { const h = html.get("/student-stories")!; equal(h.includes("With Permission"), true); return equal(h.includes("Hidden words."), false); });
    await check("WhatsApp", "Enquiry form writes the visitor's question into a WhatsApp message", async () => { const p = await fresh(); await p.goto(`${base}/contact`); await p.evaluate(() => { window.open = (u) => { document.title = String(u); return null; }; }); await p.getByLabel("Full name").first().fill("Asha"); await p.getByLabel("Your question").fill("Is IELTS needed?"); await p.getByRole("button", { name: "Ask on WhatsApp instead" }).click(); const u = new URL(await p.title()); equal(u.host + u.pathname, "wa.me/918618334698"); const m = u.searchParams.get("text")!; return m.includes("Name: Asha") && m.includes("Is IELTS needed?"); });
    await check("SEO", "The old Bengaluru country pages lead to the pages for all of India", async () => { for (const c of ["uk", "germany"]) { const r = await fetch(`${base}/study-in-${c}-consultants-bangalore?utm_source=google`, { redirect: "manual" }); equal(r.status, 308, c); equal(new URL(r.headers.get("location")!, base).href, `${base}/study-in-${c}-consultants?utm_source=google`, c); } });
    await check("SEO", "Unknown addresses return 404", async () => { for (const x of ["/nope", "/destinations/nope", "/destinations/nope/universities", "/destinations/japan/universities", "/universities/nope", "/courses/nope", "/blog/nope", "/events/nope", "/legal/nope"]) equal((await fetch(base + x)).status, 404, x); });
    await check("Search", "University filters, course search and level filter", async () => { await db.query("insert into universities (slug,name,country_id,city,levels,areas,intakes,tuition_min,currency) select 'filter-uni','Filter Uni',id,'Filtertown','[\"postgraduate\"]','[\"law\"]','[\"September\"]',15000,'GBP' from countries where slug='united-kingdom'"); const has = async (q: string, want: boolean) => equal((await (await fetch(`${base}/universities?${q}`)).text()).includes("/universities/filter-uni"), want, q); for (const q of ["q=filter", "q=Law&country=united-kingdom&city=Filtertown", "city=Filtertown", "area=law&city=Filtertown", "level=postgraduate&city=Filtertown", "intake=September&city=Filtertown", "currency=GBP&maxFee=16000&city=Filtertown", "status=guidance&city=Filtertown"]) await has(q, true); for (const q of ["country=canada", "area=design&q=filter", "level=doctoral&q=filter", "intake=May&q=filter", "currency=GBP&maxFee=9000&q=filter", "status=partner", "currency=USD&maxFee=90000&q=filter"]) await has(q, false); const c = await (await fetch(`${base}/courses?q=robotics&level=undergraduate`)).text(); equal(c.includes('href="/courses/engineering"'), true); return equal((await (await fetch(`${base}/courses?level=certificate`)).text()).match(/<main[\s\S]*<\/main>/)![0].includes('href="/courses/law"'), false); });
    await check("Pages", "Filter form works in the browser and keeps the search in the address", async () => { const p = await fresh(); await p.goto(`${base}/universities`); await p.locator("#filters select[name=country]").selectOption("united-kingdom"); await p.waitForURL("**country=united-kingdom**"); return equal(p.url().includes("city="), false, "clean address"); });
    await check("Pages", "No browser errors, and no sideways scrolling at 320, 390, 820 and 1366 pixels", async () => { const bad: string[] = []; await Promise.all([320, 390, 820, 1366].map(async (width) => { const p = await fresh({ viewport: { width, height: 800 } }); let at = ""; p.on("pageerror", (e) => bad.push(`${at} ${e.message}`)); p.on("console", (m) => { if (m.type() === "error") bad.push(`${at} ${m.text().slice(0, 160)}`); }); for (at of [...fixed.slice(0, 14), "/legal/privacy-policy", "/destinations/united-kingdom", "/destinations/united-states/universities", "/courses/medicine", "/blog/ielts-pte-toefl-which-test", "/events/e2e-open-day", all.find((x) => x.startsWith("/universities/"))!].filter(Boolean)) { await p.goto(base + at); const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (over > 0) bad.push(`${at} @${width} overflow ${over}`); } })); if (bad.length) throw new Error([...new Set(bad)].slice(0, 6).join(" | ")); });
    await check("Accessibility", "Automated WCAG 2.1 AA checks on 20 public pages, desktop and phone", async () => { const bad: string[] = []; await Promise.all([{ width: 1366, height: 850 }, { width: 390, height: 844 }].map(async (viewport) => { const p = await fresh({ viewport, reducedMotion: "reduce" }); for (const x of [...fixed.slice(0, 15), "/destinations/united-kingdom", "/destinations/united-states/universities", "/courses/medicine", "/blog/ielts-pte-toefl-which-test", "/events/e2e-open-day", "/newsletter/confirm?token=x"]) { await p.goto(base + x); const r = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze(); bad.push(...r.violations.map((v) => `${x} ${v.id}: ${v.nodes[0].target} ${v.nodes[0].failureSummary?.slice(0, 120)}`)); } })); if (bad.length) throw new Error([...new Set(bad)].slice(0, 6).join(" | ")); });
    await check("Pages", "Header items never overlap between 640 and 1920 pixels", async () => { const p = await fresh(); await p.goto(`${base}/about`); const bad: string[] = []; for (const width of [640, 820, 1023, 1024, 1100, 1210, 1279, 1280, 1366, 1920]) { await p.setViewportSize({ width, height: 800 }); const gap = await p.evaluate(() => { const parts = [...document.querySelectorAll("header .wrap:first-child > a, header nav[aria-label=Main] > *, header .wrap:first-child > div > *")].map((e) => e.getBoundingClientRect()).filter((r) => r.width).sort((a, b) => a.left - b.left); return Math.min(innerWidth - parts.at(-1)!.right, ...parts.slice(1).map((r, i) => r.left - parts[i].right)); }); if (gap < 7) bad.push(`${width}: ${Math.round(gap)}`); } if (bad.length) throw new Error(bad.join(", ")); });
    await check("Mobile", "Menu, call bar and dialog work on a phone", async () => { const p = await fresh({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await p.goto(base); await p.getByRole("button", { name: "Open menu" }).click(); await p.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Universities" }).click(); await p.waitForURL("**/universities"); await p.getByRole("link", { name: "Call", exact: true }).waitFor(); equal(await p.getByRole("link", { name: "Call", exact: true }).getAttribute("href"), "tel:+918618334698"); await p.getByRole("link", { name: "Book free", exact: true }).click(); await p.getByRole("dialog").getByLabel("Full name").waitFor(); });
    await check("Accessibility", "Keyboard: skip link, destination menu, Escape", async () => { const p = await fresh(); await p.goto(`${base}/about`); await p.keyboard.press("Tab"); equal(await p.evaluate(() => document.activeElement?.textContent), "Skip to content"); const b = p.locator("header").getByRole("button", { name: "Destinations" }); await b.focus(); await p.keyboard.press("Enter"); await p.locator("#destinations-panel").getByRole("link", { name: "Germany" }).waitFor(); await p.keyboard.press("Escape"); await p.locator("#destinations-panel").waitFor({ state: "hidden" }); return equal(await b.evaluate((e) => e === document.activeElement), true, "focus returns"); });
    await check("Popup", "Exit intent opens once, then stays quiet", async () => { const p = await fresh(); await p.goto(`${base}/about`); await p.waitForTimeout(8300); const leave = () => p.evaluate(() => document.dispatchEvent(new MouseEvent("mouseout", { clientY: -1, bubbles: true }))); await leave(); await p.getByRole("dialog").waitFor(); await p.keyboard.press("Escape"); await p.goto(`${base}/courses`); await p.waitForTimeout(8300); await leave(); await p.waitForTimeout(400); return equal(await p.getByRole("dialog").count(), 0, "second popup"); });
    await check("Motion", "Reduced motion turns off smooth scrolling and shows all content", async () => { const p = await fresh({ reducedMotion: "reduce" }); await p.goto(base); await p.waitForTimeout(500); return equal(await p.evaluate(() => document.documentElement.classList.contains("lenis")), false); });
    await check("Pages", "Without JavaScript the pages, menu links and search still work", async () => { const p = await fresh({ javaScriptEnabled: false }); await p.goto(base); await p.getByRole("heading", { level: 1 }).waitFor(); await p.locator("main form[role=search]").getByRole("button", { name: "Search" }).click(); equal(new URL(p.url()).pathname, "/universities"); });
  };

  const groups = { forms, security, admin, pages };
  await Promise.all(Object.entries(groups).filter(([k]) => !only || k === only).map(([, run]) => run()));
} catch (error) {
  results.push({ group: "Setup", test: "Test run", ok: false, detail: (error as Error).message });
} finally {
  await browser?.close(); server.kill(); smtp.close(); pushServer.close(); fs.rmSync(certs, { recursive: true }); await db.end().catch(() => {});
  await new Promise((r) => setTimeout(r, 400));
  await setup.query(`drop database if exists ${name}`); await setup.end();
}
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.group}: ${r.test}${r.detail ? `  [${r.detail}]` : ""}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed} of ${results.length} passed`);
if (failed && /error/i.test(log)) console.log(log.slice(-2500));
process.exit(failed ? 1 : 0);
