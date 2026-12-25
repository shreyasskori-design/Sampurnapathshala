"use server";
import { and, eq, ne } from "drizzle-orm";
import { db, t } from "@/db";
import { logError } from "@/lib/security";

type State = { ok: boolean; message: string } | null;
const token = (form: FormData) => String(form.get("token") ?? "").slice(0, 100);
const failed = { ok: false, message: "We could not save that just now. Please try again in a minute." };

// Both changes need a button press, so mail scanners that open links cannot trigger them.
export async function confirmSubscription(_: State, form: FormData): Promise<State> {
  try {
    const rows = await db.update(t.subscribers).set({ status: "active", confirmedAt: new Date(), unsubscribedAt: null })
      .where(and(eq(t.subscribers.token, token(form)), ne(t.subscribers.status, "unsubscribed"))).returning({ id: t.subscribers.id });
    return rows.length ? { ok: true, message: "" } : { ok: false, message: "This link is no longer valid. Please subscribe again from our home page." };
  } catch (error) { await logError("newsletter-confirm", error); return failed; }
}
export async function unsubscribe(_: State, form: FormData): Promise<State> {
  try {
    const rows = await db.update(t.subscribers).set({ status: "unsubscribed", unsubscribedAt: new Date() }).where(eq(t.subscribers.token, token(form))).returning({ id: t.subscribers.id });
    return rows.length ? { ok: true, message: "" } : { ok: false, message: "We could not find this subscription. Write to us and we will remove you by hand." };
  } catch (error) { await logError("newsletter-unsubscribe", error); return failed; }
}
