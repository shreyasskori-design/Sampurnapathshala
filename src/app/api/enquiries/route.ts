import { eq } from "drizzle-orm";
import { after } from "next/server";
import { t, transaction } from "@/db";
import { processOutbox, queueEmail } from "@/lib/email";
import { enquirySchema, type EnquiryInput } from "@/lib/forms";
import { channelOf, firstFollowUp } from "@/lib/pipeline";
import { publicForm } from "@/lib/public-api";
import { announceLead } from "@/lib/push";
import { makeReference } from "@/lib/reference";
import { SITE_URL, consentText, enquiryKinds, formatDate } from "@/lib/site";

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

/** The limit is high because a college, an event or a mobile network can put many students behind one address. */
export const POST = publicForm("enquiry", enquirySchema, { max: 120, seconds: 900 }, async (data) => {
  const { website: _w, startedAt: _s, turnstile: _t, consent: _c, marketing, preferredDate, submissionId, kind, ...rest } = data;
  const values = { ...rest, preferredDate: preferredDate || null, marketingConsent: marketing, consentText };

  const saved = await transaction(async (tx) => {
    const [existing] = await tx.select({ id: t.enquiries.id, reference: t.enquiries.reference, complete: t.enquiries.complete, createdAt: t.enquiries.createdAt })
      .from(t.enquiries).where(eq(t.enquiries.submissionId, submissionId)).for("update");
    // Later steps may only complete the visitor's own recent, unfinished form.
    if (existing && (existing.complete || existing.createdAt.getTime() < Date.now() - 86_400_000)) return existing;
    let row: { id: number; reference: string };
    if (existing) {
      row = existing;
      await tx.update(t.enquiries).set({ ...values, updatedAt: new Date() }).where(eq(t.enquiries.id, existing.id));
    } else {
      const reference = makeReference();
      const [{ id }] = await tx.insert(t.enquiries).values({ ...values, kind, submissionId, reference, channel: channelOf(data.utm), followUpOn: firstFollowUp() }).$returningId();
      row = { id, reference };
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
  // An unfinished form is announced later, by the timer, if the student does not come back to it.
  if (data.complete) after(() => announceLead({ id: saved.id, ...data }));
  return { ok: true, reference: saved.reference };
});
