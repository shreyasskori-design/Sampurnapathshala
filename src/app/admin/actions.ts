"use server";
import { randomBytes } from "node:crypto";
import { and, eq, inArray, like as startsWith } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import sharp from "sharp";
import { z } from "zod";
import { db, errorCode, t, transaction, type Tx } from "@/db";
import { parseForm, publishingRules, type Errors } from "@/lib/admin/parse";
import { decode, readLeads } from "@/lib/admin/lead-file";
import { resources, settingGroups } from "@/lib/admin/resources";
import { audit, can, createSession, destroySession, deviceId, endSessions, forgetDevice, makeResetToken, readResetToken, rememberDevice, requireUser, RESET_MINUTES, safeNext, type Role } from "@/lib/auth";
import { mailProvider, processOutbox, queueEmail, sendNow } from "@/lib/email";
import { hashPassword, passwordProblem, verifyPassword } from "@/lib/password";
import { figureMetrics } from "@/lib/performance";
import { channels, likelihoods, lostReasons, milestonesFor, nextFollowUp } from "@/lib/pipeline";
import { deviceSchema, sendToDevices } from "@/lib/push";
import { makeReference } from "@/lib/reference";
import { clientIp, logError, rateLimit } from "@/lib/security";
import { normalisePhone } from "@/lib/forms";
import { enquiryStatuses, formatDate, indianDay, marketingText, SITE_URL, type EnquiryStatus } from "@/lib/site";

export type FormState = { ok?: boolean; message?: string; errors?: Errors } | null;
const id = (form: FormData, name = "id") => z.coerce.number().int().positive().parse(form.get(name));
const text = (form: FormData, name: string, max = 5000) => String(form.get(name) ?? "").trim().slice(0, max);
let decoy: Promise<string> | undefined;

/* ---------- Sign in and accounts ---------- */
export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 300);
  const [byIp, byEmail] = await Promise.all([rateLimit("login-ip", clientIp(await headers()), 30, 900), rateLimit("login-email", email, 8, 900)]);
  if (!byIp || !byEmail) return { message: "Too many attempts. Please wait 15 minutes and try again." };
  const [user] = await db.select().from(t.users).where(eq(t.users.email, email));
  // Unknown addresses take the same time as known ones.
  const valid = await verifyPassword(password, user?.passwordHash ?? (await (decoy ??= hashPassword(randomBytes(16).toString("hex")))));
  if (!user || !valid || !user.active) {
    await audit(user?.id ?? null, "Sign-in refused", email);
    return { message: "That email and password do not match an active account." };
  }
  await db.update(t.users).set({ lastLoginAt: new Date() }).where(eq(t.users.id, user.id));
  await createSession(user.id);
  await audit(user.id, "Signed in");
  redirect(user.mustChangePassword ? "/admin/account?first=1" : safeNext(text(form, "next", 300)));
}
/** Emails a reset link. The answer is the same for every address, so nobody can find out who has an account. */
export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  if (!mailProvider()) return { message: "Reset emails are not switched on yet. Please ask an owner." };
  const email = z.email().safeParse(text(form, "email", 200).toLowerCase());
  if (!email.success) return { errors: { email: "Enter a valid email" } };
  const [byIp, byEmail] = await Promise.all([rateLimit("reset-ip", clientIp(await headers()), 10, 3600), rateLimit("reset-email", email.data, 3, 3600)]);
  if (!byIp || !byEmail) return { message: "Too many requests. Please wait an hour and try again." };
  after(async () => {
    try {
      const [user] = await db.select().from(t.users).where(and(eq(t.users.email, email.data), eq(t.users.active, true)));
      if (!user) return;
      await sendNow({
        to: user.email, subject: "Reset your staff password", heading: "Choose a new password",
        paragraphs: [`Someone asked to reset the password for your staff account. The link works once, for ${RESET_MINUTES} minutes.`, "If it was not you, ignore this email. Your password stays the same."],
        button: { label: "Choose a new password", url: `${SITE_URL}/admin/login/reset?token=${makeResetToken(user)}` },
      });
      await audit(user.id, "Sent a password reset link", user.email);
    } catch (error) { await logError("password-reset", error); }
  });
  return { ok: true, message: `If that email has an account, a link is on its way. It works for ${RESET_MINUTES} minutes. Check the spam folder too.` };
}
export async function setPasswordByLink(_: FormState, form: FormData): Promise<FormState> {
  if (!(await rateLimit("reset-use-ip", clientIp(await headers()), 20, 900))) return { message: "Too many attempts. Please wait 15 minutes." };
  const next = String(form.get("next") ?? "");
  const problem = passwordProblem(next);
  if (problem) return { errors: { next: problem } };
  if (next !== form.get("again")) return { errors: { again: "The two passwords differ" } };
  const user = await readResetToken(text(form, "token", 200));
  if (!user) return { message: "This link has been used or is too old. Please ask for a new one." };
  // Matching the old hash as well means that two requests with one link cannot both succeed.
  const [saved] = await db.update(t.users).set({ passwordHash: await hashPassword(next), mustChangePassword: false }).where(and(eq(t.users.id, user.id), eq(t.users.passwordHash, user.passwordHash)));
  if (!saved.affectedRows) return { message: "This link has been used or is too old. Please ask for a new one." };
  await endSessions(user.id);
  await audit(user.id, "Reset own password by email link");
  redirect("/admin/login?reset=1");
}
export async function signOut() {
  await destroySession();
  redirect("/admin/login");
}
export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser(undefined, true);
  if (!(await rateLimit("password", String(me.id), 10, 900))) return { message: "Too many attempts. Please wait 15 minutes." };
  const next = String(form.get("next") ?? "");
  const [row] = await db.select({ hash: t.users.passwordHash }).from(t.users).where(eq(t.users.id, me.id));
  if (!(await verifyPassword(String(form.get("current") ?? ""), row.hash))) return { errors: { current: "This is not your current password" } };
  const problem = passwordProblem(next);
  if (problem) return { errors: { next: problem } };
  if (next !== form.get("again")) return { errors: { again: "The two passwords differ" } };
  if (next === form.get("current")) return { errors: { next: "Choose a new password" } };
  await db.update(t.users).set({ passwordHash: await hashPassword(next), mustChangePassword: false }).where(eq(t.users.id, me.id));
  await endSessions(me.id, true);
  await audit(me.id, "Changed own password");
  refresh(); // clears the temporary password notice
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}

/* ---------- Alerts on a phone ---------- */
export async function saveDevice(input: unknown): Promise<FormState> {
  const me = await requireUser("leads");
  const device = deviceSchema.safeParse(input);
  if (!device.success) return { message: "This browser's alerts are not supported. Use Chrome on Android, or the home-screen app on iPhone." };
  if (!(await rateLimit("device", String(me.id), 20, 3600))) return { message: "Too many attempts. Please wait an hour." };
  const old = await deviceId();
  const row = { id: randomBytes(24).toString("base64url"), userId: me.id, ...device.data };
  await transaction(async (tx) => {
    if (old) await tx.delete(t.pushDevices).where(eq(t.pushDevices.id, old));
    await tx.delete(t.pushDevices).where(eq(t.pushDevices.endpoint, row.endpoint));
    await tx.insert(t.pushDevices).values(row);
  });
  await rememberDevice(row.id);
  await audit(me.id, "Switched phone alerts on", row.label);
  refresh();
  return { ok: true, message: "Alerts are on for this device." };
}
export async function removeDevice(): Promise<FormState> {
  const me = await requireUser("leads");
  await forgetDevice();
  await audit(me.id, "Switched phone alerts off");
  refresh();
  return { ok: true, message: "Alerts are off for this device." };
}
export async function testDevice(): Promise<FormState> {
  const me = await requireUser("leads");
  if (!(await rateLimit("device-test", String(me.id), 10, 900))) return { message: "Too many tests. Please wait 15 minutes." };
  const rows = await db.select().from(t.pushDevices).where(and(eq(t.pushDevices.id, (await deviceId()) ?? ""), eq(t.pushDevices.userId, me.id)));
  const sent = await sendToDevices(rows, { title: "Alerts are working", body: "New enquiries will appear here.", path: "/admin/enquiries", tag: "test" });
  return sent ? { ok: true, message: "Test sent. It should arrive in a few seconds." } : { message: "The test could not be sent. Switch alerts off and on again." };
}

const roleSchema = z.enum(t.roles);
export async function saveUser(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("users");
  const role = roleSchema.parse(form.get("role")) as Role;
  if (form.get("id")) {
    const target = id(form);
    if (target === me.id) return { message: "Another owner must change your own role or access." };
    const active = form.get("active") === "on";
    await db.update(t.users).set({ role, active }).where(eq(t.users.id, target));
    await endSessions(target);
    await audit(me.id, `Set role ${role}, ${active ? "active" : "blocked"}`, `user ${target}`);
    refresh();
  return { ok: true, message: "Saved. They will need to sign in again." };
  }
  const email = z.email().safeParse(text(form, "email", 200).toLowerCase());
  const name = text(form, "name", 100);
  if (!email.success || !name) return { errors: { ...(email.success ? {} : { email: "Enter a valid email" }), ...(name ? {} : { name: "Enter a name" }) } };
  const password = randomBytes(12).toString("base64url");
  const [added] = await db.insert(t.users).ignore().values({ email: email.data, name, role, passwordHash: await hashPassword(password) });
  if (!added.affectedRows) return { errors: { email: "This person already has an account" } };
  await audit(me.id, `Added ${role}`, email.data);
  refresh();
  return { ok: true, message: `Account ready. Temporary password, shown once: ${password}` };
}
export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("users");
  const target = id(form);
  if (target === me.id) return { message: "Use My account to change your own password." };
  const password = randomBytes(12).toString("base64url");
  await db.update(t.users).set({ passwordHash: await hashPassword(password), mustChangePassword: true }).where(eq(t.users.id, target));
  await endSessions(target);
  await audit(me.id, "Reset password", `user ${target}`);
  return { ok: true, message: `Temporary password, shown once: ${password}` };
}

/* ---------- Leads ---------- */
/** Moves a lead to a stage, with its milestone dates, its next follow-up and a line in its history. */
async function moveLead(tx: Tx, enquiryId: number, userId: number, status: EnquiryStatus, chosen?: string | null, extra: Partial<typeof t.enquiries.$inferInsert> = {}) {
  const [before] = await tx.select().from(t.enquiries).where(eq(t.enquiries.id, enquiryId)).for("update");
  if (!before) return null;
  const changed = before.status !== status;
  const followUpOn = nextFollowUp(status, chosen === undefined ? before.followUpOn : chosen, changed);
  await tx.update(t.enquiries).set({ ...extra, ...(changed ? milestonesFor(before, status) : {}), status, followUpOn, updatedAt: new Date() }).where(eq(t.enquiries.id, enquiryId));
  if (changed) await tx.insert(t.enquiryNotes).values({ enquiryId, userId, kind: "status", body: `${enquiryStatuses[before.status]} → ${enquiryStatuses[status]}` });
  if (extra.intake !== undefined && extra.intake !== before.intake) await tx.insert(t.enquiryNotes).values({ enquiryId, userId, kind: "status", body: `Start month: ${before.intake || "not known"} → ${extra.intake || "not known"}` });
  return { before, followUpOn };
}
const isoDay = (form: FormData, name: string) => (/^\d{4}-\d{2}-\d{2}$/.test(text(form, name)) && !Number.isNaN(Date.parse(text(form, name))) ? text(form, name) : null);
/** Whole rupees, typed with or without commas. */
function rupees(form: FormData, name: string): number | null | undefined {
  const raw = text(form, name, 20).replace(/[₹,\s]/g, "");
  return raw === "" ? null : /^\d{1,9}$/.test(raw) ? Number(raw) : undefined;
}

export async function updateEnquiry(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads");
  const enquiryId = id(form);
  const status = text(form, "status") as EnquiryStatus;
  if (!Object.hasOwn(enquiryStatuses, status)) return { message: "Choose a status." };
  const lostReason = status === "closed" ? text(form, "lostReason") : "";
  if (status === "closed" && !Object.hasOwn(lostReasons, lostReason)) return { message: "Choose why this lead was lost. It shows us what to fix." };
  const likelihood = Object.hasOwn(likelihoods, text(form, "likelihood")) ? text(form, "likelihood") : "";
  const assignedTo = form.get("assignedTo") ? id(form, "assignedTo") : null;
  const intake = text(form, "intake", 80);
  const moved = await transaction((tx) => moveLead(tx, enquiryId, me.id, status, isoDay(form, "followUpOn"), { lostReason, likelihood, assignedTo, intake }));
  refresh();
  if (!moved) return { message: "This enquiry no longer exists." };
  return { ok: true, message: moved.followUpOn ? `Saved. Next follow-up: ${formatDate(moved.followUpOn)}` : "Saved" };
}
/** One press after a call or message, so that logging it takes less time than skipping it. */
export async function logContact(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads");
  const enquiryId = id(form);
  const outcome = z.enum(["no_answer", "messaged", "spoke"]).parse(form.get("outcome"));
  const said = { no_answer: "Called, no answer", messaged: "Sent a message", spoke: "Spoke with the student" }[outcome];
  const moved = await transaction(async (tx) => {
    const [e] = await tx.select({ status: t.enquiries.status, followUpOn: t.enquiries.followUpOn }).from(t.enquiries).where(eq(t.enquiries.id, enquiryId)).for("update");
    if (!e) return null;
    const next = outcome === "spoke" ? (e.status === "new" || e.status === "contact_attempted" ? "contacted" : e.status) : e.status === "new" ? "contact_attempted" : e.status;
    await tx.insert(t.enquiryNotes).values({ enquiryId, userId: me.id, kind: "contact", body: said });
    // A date that has come has now been dealt with, so the next one is worked out from today.
    const later = e.followUpOn && e.followUpOn > indianDay() ? e.followUpOn : null;
    return moveLead(tx, enquiryId, me.id, next, later);
  });
  refresh();
  if (!moved) return { message: "This enquiry no longer exists." };
  return { ok: true, message: `${said}.${moved.followUpOn ? ` Next follow-up: ${formatDate(moved.followUpOn)}` : ""}` };
}
export async function saveOutcome(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads");
  const enquiryId = id(form);
  const channel = text(form, "channel");
  if (!Object.hasOwn(channels, channel)) return { message: "Choose where the lead came from." };
  const expectedInr = rupees(form, "expectedInr"), receivedInr = rupees(form, "receivedInr");
  if (expectedInr === undefined || receivedInr === undefined) return { message: "Enter amounts in whole rupees." };
  const signedUpOn = isoDay(form, "signedUpOn");
  if (signedUpOn && signedUpOn > indianDay()) return { message: "The sign-up date is in the future." };
  const travelledOn = isoDay(form, "travelledOn");
  if (travelledOn && travelledOn > indianDay()) return { message: "The travel date is in the future. Add it once the student has left." };
  if (travelledOn && (!signedUpOn || travelledOn < signedUpOn)) return { message: "Add the sign-up date first. It cannot be later than the travel date." };
  const found = await transaction(async (tx) => {
    const [before] = await tx.select({ on: t.enquiries.signedUpOn, left: t.enquiries.travelledOn }).from(t.enquiries).where(eq(t.enquiries.id, enquiryId)).for("update");
    if (!before) return false;
    await tx.update(t.enquiries).set({ channel, expectedInr, receivedInr, signedUpOn, travelledOn, updatedAt: new Date() }).where(eq(t.enquiries.id, enquiryId));
    if (before.on !== signedUpOn) await tx.insert(t.enquiryNotes).values({ enquiryId, userId: me.id, kind: "status", body: signedUpOn ? `Signed up for our services on ${formatDate(signedUpOn)}` : "Sign-up date removed" });
    if (before.left !== travelledOn) await tx.insert(t.enquiryNotes).values({ enquiryId, userId: me.id, kind: "status", body: travelledOn ? `Travelled to study on ${formatDate(travelledOn)}` : "Travel date removed" });
    return true;
  });
  refresh();
  return found ? { ok: true, message: "Saved" } : { message: "This enquiry no longer exists." };
}
/** Leads from calls, WhatsApp, visits and events, so that nobody is followed up from memory. */
export async function createLead(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads");
  const errors: Errors = {};
  const name = text(form, "name", 100), phone = normalisePhone(text(form, "phone", 30)), channel = text(form, "channel");
  const email = text(form, "email", 200).toLowerCase();
  if (name.length < 2) errors.name = "Enter the student's name";
  if (!phone) errors.phone = "Enter a 10-digit Indian mobile, or start with + and the country code";
  if (email && !z.email().safeParse(email).success) errors.email = "Enter a valid email, or leave it empty";
  if (!Object.hasOwn(channels, channel)) errors.channel = "Choose where the lead came from";
  if (form.get("consent") !== "on") errors.consent = "Add only people who asked us to contact them";
  if (Object.keys(errors).length) return { errors, message: "Nothing was saved." };
  const [same] = await db.select({ reference: t.enquiries.reference, name: t.enquiries.name }).from(t.enquiries).where(eq(t.enquiries.phone, phone!)).limit(1);
  if (same && form.get("again") !== "on") return { errors: { phone: `This number is already saved for ${same.name} (${same.reference}). Search for it, or tick the last box to add it again.` }, message: "Nothing was saved." };
  const added = await transaction(async (tx) => {
    const [row] = await tx.insert(t.enquiries).values({
      reference: makeReference(), submissionId: crypto.randomUUID(), kind: "staff", name, phone: phone!, email, channel,
      city: text(form, "city", 80), destination: text(form, "destination", 160), course: text(form, "course", 160), intake: text(form, "intake", 80), qualification: text(form, "qualification", 160), message: text(form, "message", 2000),
      assignedTo: me.id, followUpOn: indianDay(), consentText: `Recorded by ${me.name}: this person contacted us, or asked us in person, to get in touch about studying abroad.`,
    }).$returningId();
    return row.id;
  });
  await audit(me.id, "Added a lead", `enquiry ${added}`);
  redirect(`/admin/enquiries/${added}`);
}
/** Many leads from one file. Good rows are saved even when others have a problem, and a saved number is never added twice. */
export async function importLeads(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads");
  const file = form.get("file"), channel = text(form, "channel");
  if (!(file instanceof File) || !file.size) return { message: "Choose a CSV file." };
  if (file.size > 2_000_000) return { message: "The file is too large. The limit is 2 MB." };
  if (!Object.hasOwn(channels, channel)) return { message: "Choose where the leads came from." };
  if (form.get("consent") !== "on") return { message: "Upload only people who asked us to contact them." };
  const [owner] = await db.select({ id: t.users.id, name: t.users.name, email: t.users.email }).from(t.users).where(and(eq(t.users.id, id(form, "assignedTo")), eq(t.users.active, true)));
  if (!owner) return { message: "Choose a counsellor." };
  const { leads, problems } = readLeads(decode(new Uint8Array(await file.arrayBuffer())));
  const fileName = file.name.replace(/[^\w. -]/g, "").slice(0, 80) || "a file";
  const errors: Errors = Object.fromEntries(problems.map((p, i) => [`row${i}`, p]));
  const added = !leads.length ? [] : await transaction(async (tx) => {
    const known = new Set((await tx.select({ phone: t.enquiries.phone }).from(t.enquiries).where(inArray(t.enquiries.phone, leads.map((l) => l.phone)))).map((r) => r.phone));
    const fresh = leads.filter((l) => {
      if (known.has(l.phone)) { errors[`line${l.line}`] = `Row ${l.line}, ${l.name}: skipped, this number is already saved.`; return false; }
      known.add(l.phone);
      return true;
    });
    const values = fresh.map(({ line: _line, ...l }) => ({
      ...l, reference: makeReference(), submissionId: crypto.randomUUID(), kind: "staff", channel, assignedTo: owner.id, followUpOn: indianDay(),
      consentText: `Uploaded by ${me.name} from ${fileName}, who confirmed that this person asked us to get in touch about studying abroad.`,
    }));
    if (!values.length) return values;
    await tx.insert(t.enquiries).values(values);
    if (form.get("tell") === "on") await queueEmail(tx, {
      to: owner.email, subject: `${values.length} new ${values.length === 1 ? "lead" : "leads"} for you`, heading: `${owner.name.split(" ")[0]}, you have ${values.length} new ${values.length === 1 ? "lead" : "leads"}`,
      paragraphs: [`${me.name} assigned ${values.length === 1 ? "this student" : "these students"} to you. Please call or message them today, then log each contact in the dashboard.`, ...(values.length > 25 ? ["The first 25 are below. The dashboard has the rest."] : [])],
      rows: values.slice(0, 25).map((v) => [v.name.split(" ")[0], [v.reference, v.intake && `wants to start: ${v.intake}`].filter(Boolean).join(", ")]),
      button: { label: "Open your leads", url: `${SITE_URL}/admin/enquiries?assigned=${owner.id}&due=1` },
    });
    return values;
  });
  if (added.length) {
    await audit(me.id, "Uploaded leads", `${added.length} from ${fileName}, for ${owner.name}`);
    after(() => processOutbox());
  }
  refresh();
  const skipped = Object.keys(errors).length;
  return { ok: added.length > 0, errors, message: `${added.length ? `${added.length} added for ${owner.name}.` : "Nobody was added."}${skipped && leads.length ? ` ${skipped} not added, see above.` : ""}` };
}
export async function saveFigures(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("performance");
  const month = text(form, "month", 7);
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) return { message: "Choose a month." };
  const values = Object.keys(figureMetrics).map((metric) => [metric, rupees(form, metric)] as const);
  if (values.some(([, v]) => v === undefined)) return { message: "Nothing was saved. Use whole numbers." };
  await transaction(async (tx) => {
    await tx.delete(t.monthlyFigures).where(eq(t.monthlyFigures.month, month));
    const rows = values.flatMap(([metric, value]) => (value == null ? [] : [{ month, metric, value }]));
    if (rows.length) await tx.insert(t.monthlyFigures).values(rows);
  });
  await audit(me.id, "Saved monthly figures", month);
  refresh();
  return { ok: true, message: "Saved" };
}
export async function addNote(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads");
  const body = text(form, "body", 4000);
  if (!body) return { message: "Write something first." };
  await db.insert(t.enquiryNotes).values({ enquiryId: id(form), userId: me.id, body });
  refresh();
  return { ok: true, message: "Note added" };
}
export async function addAppointment(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads");
  const enquiryId = id(form);
  const startsAt = new Date(`${text(form, "startsAt")}:00+05:30`);
  if (Number.isNaN(startsAt.getTime())) return { message: "Choose a date and time." };
  if (startsAt < new Date()) return { message: "Choose a time in the future." };
  const mode = z.enum(["phone", "video", "office"]).parse(form.get("mode"));
  const counsellorId = form.get("counsellorId") ? id(form, "counsellorId") : me.id;
  await transaction(async (tx) => {
    await tx.insert(t.appointments).values({ enquiryId, counsellorId, startsAt, mode, details: text(form, "details", 500) });
    const [e] = await tx.select({ status: t.enquiries.status }).from(t.enquiries).where(eq(t.enquiries.id, enquiryId)).for("update");
    // The next follow-up is the day of the consultation, so a missed one is noticed.
    const early = ["new", "contact_attempted", "contacted", "qualified"].includes(e.status);
    await moveLead(tx, enquiryId, me.id, early ? "counselling_scheduled" : e.status, new Date(startsAt.getTime() + 19_800_000).toISOString().slice(0, 10));
  });
  refresh();
  return { ok: true, message: "Consultation scheduled" };
}
export async function setAppointmentStatus(form: FormData) {
  const me = await requireUser("leads");
  const status = z.enum(["scheduled", "completed", "cancelled", "missed"]).parse(form.get("status"));
  await transaction(async (tx) => {
    const [a] = await tx.select({ enquiryId: t.appointments.enquiryId, lead: t.enquiries.status }).from(t.appointments).innerJoin(t.enquiries, eq(t.enquiries.id, t.appointments.enquiryId)).where(eq(t.appointments.id, id(form)));
    if (!a) return;
    await tx.update(t.appointments).set({ status }).where(eq(t.appointments.id, id(form)));
    const early = ["new", "contact_attempted", "contacted", "qualified", "counselling_scheduled"].includes(a.lead);
    if (status === "completed" && early) await moveLead(tx, a.enquiryId, me.id, "counselling_completed", null);
    // Someone who missed or cancelled a consultation should hear from us the same day.
    else if ((status === "missed" || status === "cancelled") && !["enrolled", "closed"].includes(a.lead)) await moveLead(tx, a.enquiryId, me.id, a.lead, indianDay());
  });
  redirect(text(form, "back").startsWith("/admin/") ? text(form, "back") : "/admin/calendar");
}
/** Permanent erasure, for example after a request under the data protection law. */
export async function eraseEnquiry(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads.export");
  const enquiryId = id(form);
  const [row] = await db.select({ reference: t.enquiries.reference, email: t.enquiries.email }).from(t.enquiries).where(eq(t.enquiries.id, enquiryId));
  if (!row) return { message: "This enquiry no longer exists." };
  if (text(form, "confirm").toUpperCase() !== row.reference) return { message: `Type ${row.reference} to confirm.` };
  await transaction(async (tx) => {
    await tx.delete(t.emailOutbox).where(eq(t.emailOutbox.dedupeKey, `lead-${enquiryId}`));
    await tx.delete(t.emailOutbox).where(eq(t.emailOutbox.dedupeKey, `ack-${enquiryId}`));
    await tx.delete(t.emailOutbox).where(startsWith(t.emailOutbox.dedupeKey, `seq-${enquiryId}-%`));
    // Morning reminders name the students who were due.
    await tx.delete(t.emailOutbox).where(startsWith(t.emailOutbox.dedupeKey, "digest-%"));
    // Only the subscription made from this form's tick box. A newsletter sign-up of their own is separate.
    if (row.email) await tx.delete(t.subscribers).where(and(eq(t.subscribers.email, row.email), eq(t.subscribers.consentText, marketingText)));
    await tx.delete(t.enquiries).where(eq(t.enquiries.id, enquiryId));
  });
  await audit(me.id, "Erased enquiry", row.reference);
  redirect("/admin/enquiries?erased=1");
}

/* ---------- Content ---------- */
export async function saveRecord(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("content");
  const key = text(form, "resource");
  const resource = Object.hasOwn(resources, key) ? resources[key] : null;
  if (!resource) return { message: "Unknown content type." };
  if (resource.locked && (!can(me.role, "site") || !form.get("id"))) return { message: "Only an owner or admin can change this page." };
  const { values, errors } = parseForm(resource.fields, form);
  Object.assign(errors, publishingRules(key, values));
  if (key === "universities" && !can(me.role, "site")) {
    const existing = form.get("id") ? (await db.select({ r: t.universities.relationship }).from(t.universities).where(eq(t.universities.id, id(form))))[0]?.r : "guidance";
    if (values.relationship !== existing && (values.relationship === "partner" || existing === "partner")) errors.relationship = "Only an owner or admin can change partner status";
  }
  if (Object.keys(errors).length) return { errors, message: "Nothing was saved. Please check the marked fields." };
  // Numbers left empty fall back to the column default when the column needs a value.
  if (values.sortOrder === null) values.sortOrder = 100;
  if (key === "articles") { if (values.published && !values.publishedAt) values.publishedAt = new Date(); }
  // A course saved by staff is theirs: the next check of the university's site must not replace it.
  if (key === "programmes") values.researchedOn = null;
  else values.updatedAt = new Date();
  const table = resource.table as unknown as typeof t.courses;
  let savedId: number;
  try {
    if (form.get("id")) {
      savedId = id(form);
      await db.update(table).set(values as never).where(eq(table.id, savedId));
    } else [{ id: savedId }] = await db.insert(table).values(values as never).$returningId();
  } catch (error) {
    const cause = errorCode(error);
    if (cause === "ER_DUP_ENTRY") return { errors: { slug: "Another entry already uses this address name" }, message: "Nothing was saved." };
    if (cause === "ER_DATA_TOO_LONG") return { message: "Nothing was saved. One of the short fields has too much text in it." };
    if (cause === "ER_NO_REFERENCED_ROW_2") return { message: "Nothing was saved. The linked country or university no longer exists." };
    await logError(`save-${key}`, error);
    return { message: "Nothing was saved because of a server problem. Please try again." };
  }
  await audit(me.id, `Saved ${resource.one}`, String(values[resource.nameField]));
  updateTag("content");
  if (!form.get("id")) redirect(`/admin/content/${key}/${savedId}?saved=1`);
  return { ok: true, message: "Saved. The website shows the change now." };
}
export async function deleteRecord(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("content");
  const key = text(form, "resource");
  if (!Object.hasOwn(resources, key)) return { message: "Unknown content type." };
  if (resources[key].locked) return { message: "This page cannot be deleted." };
  if (key === "events" && !can(me.role, "site")) return { message: "Deleting an event also deletes its registrations. Ask an owner or admin." };
  const table = resources[key].table as unknown as typeof t.courses;
  try {
    await db.delete(table).where(eq(table.id, id(form)));
  } catch (error) {
    if ((errorCode(error) ?? "").startsWith("ER_ROW_IS_REFERENCED")) return { message: "Universities still use this destination. Move or delete them first, or untick “Show on the website”." };
    throw error;
  }
  await audit(me.id, `Deleted ${resources[key].one}`, text(form, "label", 200));
  updateTag("content");
  redirect(`/admin/content/${key}?deleted=1`);
}
export async function uploadImage(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("content");
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { message: "Choose an image." };
  if (file.size > 5 * 1024 * 1024) return { message: "Choose an image under 5 MB." };
  try {
    // Re-encoding drops location data and anything hidden in the file.
    const { data, info } = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    await db.insert(t.media).values({ filename: file.name.slice(0, 200), mime: "image/webp", width: info.width, height: info.height, data, alt: text(form, "alt", 300) });
  } catch {
    return { message: "This file could not be read as a photo. Use JPG, PNG or WebP." };
  }
  await audit(me.id, "Uploaded image", file.name);
  refresh();
  return { ok: true, message: "Uploaded. You can now choose it on any content page." };
}
export async function deleteImage(form: FormData) {
  const me = await requireUser("content");
  const imageId = z.uuid().parse(form.get("id"));
  await db.delete(t.media).where(eq(t.media.id, imageId));
  await audit(me.id, "Deleted image", imageId);
  redirect("/admin/media");
}

/* ---------- Site ---------- */
export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("site");
  const key = text(form, "group");
  if (!Object.hasOwn(settingGroups, key)) return { message: "Unknown settings." };
  const { values, errors } = parseForm(settingGroups[key].fields, form);
  if (key === "founder" && values.published && (!values.name || !values.biography)) errors.published = "Add a name and biography first";
  if (Object.keys(errors).length) return { errors, message: "Nothing was saved. Please check the marked fields." };
  for (const f of settingGroups[key].fields) if (values[f.name] === null) values[f.name] = f.type === "number" ? 60 : "";
  await db.insert(t.settings).values({ key, value: values }).onDuplicateKeyUpdate({ set: { value: values, updatedAt: new Date() } });
  await audit(me.id, "Changed settings", key);
  updateTag("content");
  return { ok: true, message: "Saved. The website shows the change now." };
}
export async function removeSubscriber(form: FormData) {
  const me = await requireUser("leads.export");
  await db.delete(t.subscribers).where(eq(t.subscribers.id, id(form)));
  await audit(me.id, "Erased subscriber", `subscriber ${id(form)}`);
  redirect("/admin/subscribers");
}
export async function sendQueuedEmail(): Promise<FormState> {
  await requireUser("system");
  if (!mailProvider()) return { message: "No email provider is connected yet. Messages stay in the queue." };
  await db.update(t.emailOutbox).set({ status: "queued", attempts: 0, nextAttemptAt: new Date() }).where(eq(t.emailOutbox.status, "failed"));
  const result = await processOutbox(50);
  refresh();
  return { ok: true, message: `${result.sent} sent, ${result.failed} failed` };
}
