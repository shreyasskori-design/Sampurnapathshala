import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { after } from "next/server";
import { db, t } from "@/db";
import { processOutbox, queueEmail } from "@/lib/email";
import { newsletterSchema } from "@/lib/forms";
import { publicForm } from "@/lib/public-api";
import { SITE_URL, newsletterConsentText } from "@/lib/site";

export const POST = publicForm("newsletter", newsletterSchema, { max: 6, seconds: 3600 }, async ({ name, email, country }) => {
  await db.transaction(async (tx) => {
    const token = randomBytes(24).toString("base64url");
    await tx.insert(t.subscribers).values({ name, email, country, token, consentText: newsletterConsentText }).onConflictDoNothing();
    const [row] = await tx.select().from(t.subscribers).where(eq(t.subscribers.email, email)).for("update");
    if (row.status === "active") {
      await queueEmail(tx, {
        to: email, subject: "You are already subscribed", heading: "You are already on the list",
        paragraphs: ["Someone, probably you, entered this address on our website again. There is nothing to do. You will keep receiving our updates."],
        unsubscribeUrl: `${SITE_URL}/newsletter/unsubscribe?token=${row.token}`,
      }, { dedupeKey: `sub-${row.id}` });
      return;
    }
    await tx.update(t.subscribers).set({ status: "pending", name, country, consentText: newsletterConsentText }).where(eq(t.subscribers.id, row.id));
    await queueEmail(tx, {
      to: email, subject: "Confirm your subscription", heading: "Your future has no borders",
      paragraphs: [`Hello ${name.split(" ")[0]}, please confirm that you want study abroad updates from Sampurna Pathshala. If this was not you, ignore this email and nothing will be sent.`],
      button: { label: "Confirm subscription", url: `${SITE_URL}/newsletter/confirm?token=${row.token}` },
      unsubscribeUrl: `${SITE_URL}/newsletter/unsubscribe?token=${row.token}`,
    }, { dedupeKey: `sub-${row.id}` });
  });
  after(() => processOutbox());
  // The same answer for new and existing addresses, so the form does not reveal who is subscribed.
  return { ok: true, message: `We are sending a confirmation link to ${email}. Your subscription starts once you open it.` };
});
