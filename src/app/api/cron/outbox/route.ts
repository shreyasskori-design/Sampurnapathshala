import { timingSafeEqual } from "node:crypto";
import { lt } from "drizzle-orm";
import { db, t } from "@/db";
import { queueAutomaticEmail } from "@/lib/automation";
import { processOutbox } from "@/lib/email";
import { sendDueAlerts } from "@/lib/push";

export const dynamic = "force-dynamic";

/** Optional external schedule. Call with "Authorization: Bearer <CRON_SECRET>". */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  if (!secret || given.length !== wanted.length || !timingSafeEqual(given, wanted)) return new Response("Unauthorised", { status: 401 });
  await db.delete(t.rateLimits).where(lt(t.rateLimits.resetAt, new Date()));
  await queueAutomaticEmail();
  await sendDueAlerts();
  return Response.json(await processOutbox(50));
}
