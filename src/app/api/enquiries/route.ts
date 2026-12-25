import { randomInt } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { after } from "next/server";
import { db, t } from "@/db";
import { processOutbox, queueEmail } from "@/lib/email";
import { enquirySchema, type EnquiryInput } from "@/lib/forms";
import { publicForm } from "@/lib/public-api";
import { SITE_URL, consentText, enquiryKinds, formatDate } from "@/lib/site";

const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const makeReference = () => `SP-${Array.from({ length: 7 }, () => alphabet[randomInt(alphabet.length)]).join("")}`;

const notifyTo = () => process.env.LEADS_NOTIFY_TO ?? "info@sampurnapathshala.com";

function teamMessage(id: number, reference: string, d: EnquiryInput) {
  return {
    to: notifyTo(), replyTo: d.email,
    subject: `${enquiryKinds[d.kind]}: ${d.name}${d.destination ? `, ${d.destination}` : ""} (${reference})`,
    heading: d.complete ? "New enquiry" : "Enquiry started, not finished",
    paragraphs: [d.complete ? `${d.name} sent a ${enquiryKinds[d.kind].toLowerCase()} from the website.` : `${d.name} gave contact details and consent, then left before the last step.`],
    rows: ([
      ["Mobile", d.phone], ["WhatsApp", d.whatsapp], ["Email", d.email], ["City", d.city], ["About", d.subject], ["Destination", d.destination],
      ["Course", d.course], ["Degree", d.degree], ["Intake", d.intake], ["Qualification", d.qualification], ["Percentage or CGPA", d.score],
      ["English test", d.englishTest], ["Work experience", d.workExperience], ["Budget", d.budget], ["Preferred date", formatDate(d.preferredDate)],
      ["Message", d.message], ["Page", d.sourcePath],
    ] as [string, string][]),
    button: { label: "Open in dashboard", url: `${SITE_URL}/admin/enquiries/${id}` },
  };
}

export const POST = publicForm("enquiry", enquirySchema, { max: 12, seconds: 900 }, async (data) => {
  const { website: _w, startedAt: _s, turnstile: _t, consent: _c, marketing, preferredDate, submissionId, kind, ...rest } = data;
  const values = { ...rest, preferredDate: preferredDate || null, marketingConsent: marketing, consentText };

  const saved = await db.transaction(async (tx) => {
    const [row] = await tx.insert(t.enquiries).values({ ...values, kind, submissionId, reference: makeReference() })
      .onConflictDoUpdate({
        target: t.enquiries.submissionId,
        set: { ...values, updatedAt: new Date() },
        // Later steps may only complete the visitor's own recent, unfinished form.
        setWhere: and(eq(t.enquiries.complete, false), sql`${t.enquiries.createdAt} > now() - interval '1 day'`),
      }).returning({ id: t.enquiries.id, reference: t.enquiries.reference });
    if (!row) {
      const [existing] = await tx.select({ reference: t.enquiries.reference }).from(t.enquiries).where(eq(t.enquiries.submissionId, submissionId));
      return existing;
    }
    // An unfinished form waits 20 minutes; finishing it replaces this message with the full one.
    await queueEmail(tx, teamMessage(row.id, row.reference, data), { dedupeKey: `lead-${row.id}`, delayMinutes: data.complete ? 0 : 20 });
    if (data.complete) {
      await queueEmail(tx, {
        to: data.email, replyTo: notifyTo(), subject: `We have your enquiry (${row.reference})`, heading: `Thank you, ${data.name.split(" ")[0]}`,
        paragraphs: [
          "Your enquiry has reached our counselling team in Bengaluru. A counsellor will contact you using the details you gave us.",
          "Keep your latest marksheets, any English test score and a rough budget to hand. They make the first conversation far more useful.",
          `Your reference is ${row.reference}. Reply to this email if you want to add anything, or if you did not send this enquiry.`,
        ],
      }, { dedupeKey: `ack-${row.id}` });
    }
    return row;
  });
  after(() => processOutbox());
  return { ok: true, reference: saved.reference };
});
