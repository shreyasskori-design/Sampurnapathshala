import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq, gte, inArray, isNull, lte, ne, notInArray, or } from "drizzle-orm";
import { enquiryEmails, nurtureEmails } from "@/content/follow-up";
import { db, t } from "@/db";
import { mailProvider, queueEmail } from "./email";
import { closedStatuses } from "./pipeline";
import { SITE_URL, defaultSettings, enquiryStatuses, formatDate, indianDay, marketingText } from "./site";

const DAY = 86_400_000;
/** An email is sent within two days of its date or not at all, so switching this on never writes to old leads. */
const WINDOW = 2 * DAY;
const hourInIndia = (at: Date) => new Date(at.getTime() + 19_800_000).getUTCHours();

/** Reads the switches directly, because this runs outside a page request. */
async function switches() {
  const [row] = await db.select({ value: t.settings.value }).from(t.settings).where(eq(t.settings.key, "automation"));
  return { ...defaultSettings.automation, ...(row?.value as object | undefined) } as typeof defaultSettings.automation;
}

/** Queues the team's morning reminder and any student emails that are due. Safe to run as often as you like. */
export async function queueAutomaticEmail(at = new Date()) {
  const hour = hourInIndia(at);
  // Office hours only. Without a mail account nothing is queued, so old reminders do not pile up.
  if (!mailProvider() || hour < 10 || hour >= 18) return;
  const on = await switches();
  if (on.dailyReminder) await remindTeam();
  if (on.enquiryFollowUp || on.nurture) await writeToStudents(on, at);
}

async function queued(key: string) {
  return (await db.select({ id: t.emailOutbox.id }).from(t.emailOutbox).where(eq(t.emailOutbox.dedupeKey, key))).length > 0;
}

async function remindTeam() {
  const today = indianDay(), key = `digest-${today}`;
  if (await queued(key)) return;
  const due = await db.select({ name: t.enquiries.name, reference: t.enquiries.reference, status: t.enquiries.status, on: t.enquiries.followUpOn, owner: t.users.name })
    .from(t.enquiries).leftJoin(t.users, eq(t.users.id, t.enquiries.assignedTo))
    .where(and(lte(t.enquiries.followUpOn, today), notInArray(t.enquiries.status, closedStatuses))).orderBy(t.enquiries.followUpOn).limit(200);
  if (!due.length) return;
  const late = due.filter((d) => d.on! < today).length;
  await queueEmail(db, {
    to: process.env.LEADS_NOTIFY_TO ?? "info@sampurnapathshala.com",
    subject: `${due.length} ${due.length === 1 ? "student" : "students"} to follow up today`, heading: `${due.length} to follow up today`,
    paragraphs: [late ? `${late} of them ${late === 1 ? "is" : "are"} late. Please start there.` : "None of them is late.", ...(due.length > 25 ? ["The first 25 are below. The dashboard has the rest."] : [])],
    rows: due.slice(0, 25).map((d) => [`${d.name.split(" ")[0]}, ${d.reference}`, `${enquiryStatuses[d.status]}, due ${formatDate(d.on)}${d.owner ? `, ${d.owner}` : ", not assigned"}`]),
    button: { label: "Open the list", url: `${SITE_URL}/admin/enquiries?due=1` },
  }, { dedupeKey: key, once: true });
}

async function writeToStudents(on: { enquiryFollowUp: boolean; nurture: boolean }, at: Date) {
  const e = t.enquiries;
  const leads = await db.select().from(e).where(and(
    eq(e.complete, true), ne(e.email, ""), ne(e.kind, "staff"), isNull(e.signedUpOn), notInArray(e.status, closedStatuses),
    gte(e.createdAt, new Date(at.getTime() - 31 * DAY)), lte(e.createdAt, new Date(at.getTime() - 2 * DAY)),
    or(on.enquiryFollowUp ? inArray(e.status, ["new", "contact_attempted"]) : undefined, on.nurture ? eq(e.marketingConsent, true) : undefined),
  ));
  if (!leads.length) return;
  const countries = new Map((await db.select({ name: t.countries.name, slug: t.countries.slug }).from(t.countries).where(eq(t.countries.published, true))).map((c) => [c.name, `/destinations/${c.slug}`]));
  // Someone who enquired twice gets each email once.
  const written = new Set<string>();
  for (const lead of leads.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())) {
    const age = at.getTime() - lead.createdAt.getTime();
    const due = (m: { day: number }) => age >= m.day * DAY && age < m.day * DAY + WINDOW;
    if (written.has(lead.email)) continue;
    written.add(lead.email);
    if (on.enquiryFollowUp && (lead.status === "new" || lead.status === "contact_attempted")) {
      const mail = enquiryEmails(lead, countries.get(lead.destination) ?? "").find(due);
      if (mail) await send(lead, mail);
    }
    if (on.nurture && lead.marketingConsent) {
      const mail = nurtureEmails(lead).find(due);
      if (!mail || (await queued(`seq-${lead.id}-${mail.key}`))) continue;
      // The tick on the enquiry form is the consent. An address that has unsubscribed stays unsubscribed.
      await db.insert(t.subscribers).ignore().values({ email: lead.email, name: lead.name, country: lead.destination, status: "active", token: randomBytes(24).toString("base64url"), consentText: marketingText, confirmedAt: lead.consentAt });
      const [person] = await db.select({ status: t.subscribers.status, token: t.subscribers.token }).from(t.subscribers).where(eq(t.subscribers.email, lead.email));
      if (person?.status === "active") await send(lead, mail, `${SITE_URL}/newsletter/unsubscribe?token=${person.token}`);
    }
  }
}

type Mail = ReturnType<typeof nurtureEmails>[number];
const send = (lead: { id: number; email: string }, m: Mail, unsubscribeUrl?: string) => queueEmail(db, {
  to: lead.email, replyTo: process.env.LEADS_NOTIFY_TO ?? "info@sampurnapathshala.com", subject: m.subject, heading: m.heading, paragraphs: m.paragraphs,
  button: { label: m.button.label, url: SITE_URL + m.button.path }, unsubscribeUrl,
}, { dedupeKey: `seq-${lead.id}-${m.key}`, once: true });
