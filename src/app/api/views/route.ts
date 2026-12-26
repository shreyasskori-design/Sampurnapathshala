import { sql } from "drizzle-orm";
import { db, t } from "@/db";
import { indianDay } from "@/lib/site";
import { clientIp, rateLimit, sameOrigin } from "@/lib/security";

/** Counts page views per day and path, and contact clicks as /click/call, /click/whatsapp and /click/email. No cookie, address or visitor identifier is stored. */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (!sameOrigin(request) || /bot|crawl|spider|headless/i.test(request.headers.get("user-agent") ?? "")) return done;
  const path = (await request.text()).slice(0, 200);
  if (!/^\/[a-z0-9/-]*$/.test(path) || path.startsWith("/admin")) return done;
  try {
    if (!(await rateLimit("views", clientIp(request.headers), 200, 3600))) return done;
    await db.insert(t.pageViews).values({ day: indianDay(), path })
      .onDuplicateKeyUpdate({ set: { views: sql`${t.pageViews.views} + 1` } });
  } catch { /* Statistics are never worth an error for the visitor. */ }
  return done;
}
