import { and, count, eq, gt } from "drizzle-orm";
import { after } from "next/server";
import { t, transaction } from "@/db";
import { processOutbox, queueEmail } from "@/lib/email";
import { registrationSchema } from "@/lib/forms";
import { publicForm } from "@/lib/public-api";
import { consentText, formatDateTime } from "@/lib/site";

export const POST = publicForm("registration", registrationSchema, { max: 8, seconds: 900 }, async ({ eventId, name, email, phone, city }) => {
  const outcome = await transaction(async (tx) => {
    // Locking the event keeps two people from taking the last seat.
    const [event] = await tx.select().from(t.events)
      .where(and(eq(t.events.id, eventId), eq(t.events.published, true), eq(t.events.isDemo, false), gt(t.events.startsAt, new Date()))).for("update");
    if (!event) return { ok: false as const, message: "Registration for this event is closed." };
    const [already] = await tx.select({ id: t.eventRegistrations.id }).from(t.eventRegistrations)
      .where(and(eq(t.eventRegistrations.eventId, eventId), eq(t.eventRegistrations.email, email)));
    if (!already) {
      if (event.capacity != null) {
        const [{ taken }] = await tx.select({ taken: count() }).from(t.eventRegistrations).where(eq(t.eventRegistrations.eventId, eventId));
        if (taken >= event.capacity) return { ok: false as const, message: "This event is full. Send us an enquiry and we will tell you about the next one." };
      }
      const [row] = await tx.insert(t.eventRegistrations).values({ eventId, name, email, phone, city, consentText }).$returningId();
      const rows: [string, string][] = [["Event", event.title], ["When", formatDateTime(event.startsAt)], ["Where", event.mode === "online" ? "Online" : event.location]];
      if (event.meetingUrl) rows.push(["Joining link", event.meetingUrl]);
      await queueEmail(tx, { to: email, subject: `You are registered: ${event.title}`, heading: "Your place is reserved", rows,
        paragraphs: [event.mode === "online" && !event.meetingUrl ? "We will email the joining link before the event." : "Here is everything you need for the day."] }, { dedupeKey: `reg-${row.id}` });
      await queueEmail(tx, { to: process.env.LEADS_NOTIFY_TO ?? "info@sampurnapathshala.com", replyTo: email, subject: `Event registration: ${name}`, heading: "New event registration",
        paragraphs: [], rows: [["Event", event.title], ["Name", name], ["Mobile", phone], ["Email", email], ["City", city]] }, { dedupeKey: `reg-team-${row.id}` });
    }
    return { ok: true as const, message: `Your place at “${event.title}” is reserved. Details are on their way to ${email}.` };
  });
  after(() => processOutbox());
  return outcome;
});
