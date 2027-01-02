import "server-only";
import { and, eq, gte, isNull, lt, lte, notInArray, or } from "drizzle-orm";
import { generateVAPIDKeys, sendNotification } from "web-push";
import { z } from "zod";
import { db, t } from "@/db";
import { can, deviceId, type Role } from "./auth";
import { closedStatuses } from "./pipeline";
import { logError } from "./security";
import { SITE_URL, indianDay, leadKinds } from "./site";

/** The server only ever writes to the alert services of Google, Apple, Mozilla and Microsoft. */
const services = /^(fcm\.googleapis\.com|(?:[\w-]+\.)*push\.apple\.com|updates\.push\.services\.mozilla\.com|[\w-]+\.notify\.windows\.com)$/;
const isService = (value: string) => {
  const url = URL.canParse(value) ? new URL(value) : null;
  return !!url && url.protocol === "https:" && !url.port && !url.username && services.test(url.hostname);
};
export const deviceSchema = z.object({
  endpoint: z.string().max(1000).refine(isService),
  p256dh: z.string().regex(/^[\w-]{80,100}={0,2}$/),
  auth: z.string().regex(/^[\w-]{20,30}={0,2}$/),
  label: z.string().trim().max(60),
});

type Device = Pick<typeof t.pushDevices.$inferSelect, "id" | "endpoint" | "p256dh" | "auth">;
export type Alert = { title: string; body: string; path: string; tag: string };
type Keys = { publicKey: string; privateKey: string };

/** The key pair that identifies this site to the alert services. Made once and kept in the database. */
export async function pushKeys(): Promise<Keys> {
  const read = async () => (await db.select({ value: t.settings.value }).from(t.settings).where(eq(t.settings.key, "push-keys")))[0]?.value as Keys | undefined;
  const found = await read();
  if (found) return found;
  // Two requests can arrive together. The first pair stored is the one both use.
  await db.insert(t.settings).ignore().values({ key: "push-keys", value: generateVAPIDKeys() as unknown as Record<string, unknown> });
  return (await read())!;
}

/** Sends to each device and forgets those that no longer exist. Returns how many accepted it. */
export async function sendToDevices(devices: Device[], alert: Alert) {
  if (!devices.length) return 0;
  const keys = await pushKeys();
  const results = await Promise.all(devices.map(async (d) => {
    try {
      await sendNotification({ endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, JSON.stringify(alert), {
        vapidDetails: { subject: SITE_URL.startsWith("https:") ? SITE_URL : "https://sampurnapathshala.com", ...keys }, TTL: 12 * 3600, urgency: "high", timeout: 10_000,
      });
      return true;
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) await db.delete(t.pushDevices).where(eq(t.pushDevices.id, d.id));
      // The service's address identifies a phone, so only the status is written down.
      else await logError("push", `An alert service answered ${status ?? "nothing"}`);
      return false;
    }
  }));
  return results.filter(Boolean).length;
}

/** Whether this browser is set up to receive alerts for this person. */
export async function alertsOn(userId: number) {
  const id = await deviceId();
  return !!id && (await db.select({ id: t.pushDevices.id }).from(t.pushDevices).where(and(eq(t.pushDevices.id, id), eq(t.pushDevices.userId, userId)))).length > 0;
}

/** Devices of active staff who may see enquiries. */
async function staffDevices() {
  const rows = await db.select({ id: t.pushDevices.id, endpoint: t.pushDevices.endpoint, p256dh: t.pushDevices.p256dh, auth: t.pushDevices.auth, userId: t.users.id, role: t.users.role })
    .from(t.pushDevices).innerJoin(t.users, eq(t.users.id, t.pushDevices.userId)).where(eq(t.users.active, true));
  return rows.filter((r) => can(r.role as Role, "leads"));
}

/** True for the first caller only. */
async function claim(key: string) {
  const [result] = await db.insert(t.pushAlerts).ignore().values({ key });
  return result.affectedRows === 1;
}

type Lead = { id: number; name: string; kind: string; destination: string; complete: boolean };
/** What appears on a locked screen: first name, type and country. Never a phone number, email or message. */
export function leadAlert(lead: Lead): Alert {
  const kind = leadKinds[lead.kind as keyof typeof leadKinds] ?? "Enquiry";
  return {
    title: lead.complete ? "New enquiry" : "Enquiry started, not finished",
    body: [lead.name.trim().split(/\s+/)[0].slice(0, 40), lead.destination, kind].filter(Boolean).join(", "),
    path: `/admin/enquiries/${lead.id}`, tag: `lead-${lead.id}`,
  };
}

/** Never throws, because an alert must not affect the enquiry itself. */
export async function announceLead(lead: Lead) {
  try {
    const devices = await staffDevices();
    if (devices.length && (await claim(`lead-${lead.id}`))) await sendToDevices(devices, leadAlert(lead));
  } catch (error) { await logError("push", error); }
}

/** Announces unfinished forms after 20 minutes, and each person's follow-ups once a day from 10 am. Safe to repeat. */
export async function sendDueAlerts(at = new Date()) {
  await db.delete(t.pushAlerts).where(lt(t.pushAlerts.createdAt, new Date(at.getTime() - 30 * 86_400_000)));
  const devices = await staffDevices();
  if (!devices.length) return;
  const e = t.enquiries;
  const waiting = await db.select({ id: e.id, name: e.name, kind: e.kind, destination: e.destination, complete: e.complete }).from(e)
    .where(and(eq(e.complete, false), lte(e.createdAt, new Date(at.getTime() - 20 * 60_000)), gte(e.createdAt, new Date(at.getTime() - 3 * 3_600_000)))).limit(20);
  for (const lead of waiting) await announceLead(lead);

  const hour = new Date(at.getTime() + 19_800_000).getUTCHours();
  if (hour < 10 || hour >= 18) return;
  const today = indianDay();
  for (const userId of new Set(devices.map((d) => d.userId))) {
    const key = `due-${today}-${userId}`;
    if ((await db.select({ key: t.pushAlerts.key }).from(t.pushAlerts).where(eq(t.pushAlerts.key, key))).length) continue;
    const due = await db.select({ on: e.followUpOn }).from(e).where(and(lte(e.followUpOn, today), notInArray(e.status, closedStatuses), or(eq(e.assignedTo, userId), isNull(e.assignedTo))));
    if (!due.length || !(await claim(key))) continue;
    const late = due.filter((d) => d.on! < today).length;
    await sendToDevices(devices.filter((d) => d.userId === userId), {
      title: `${due.length} ${due.length === 1 ? "student" : "students"} to follow up today`, body: late ? `${late} of them ${late === 1 ? "is" : "are"} late. Start there.` : "None of them is late.",
      path: "/admin/enquiries?due=1", tag: "due",
    });
  }
}
