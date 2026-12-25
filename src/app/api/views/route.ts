import { sql } from "drizzle-orm";
import { db, t } from "@/db";
import { clientIp, rateLimit, sameOrigin } from "@/lib/security";

/** Counts page views per day and path. No cookie, address or visitor identifier is stored. */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (!sameOrigin(request) || /bot|crawl|spider|headless/i.test(request.headers.get("user-agent") ?? "")) return done;
  const path = (await request.text()).slice(0, 200);
  if (!/^\/[a-z0-9/-]*$/.test(path) || path.startsWith("/admin")) return done;
  try {
    if (!(await rateLimit("views", clientIp(request.headers), 200, 3600))) return done;
    await db.insert(t.pageViews).values({ day: sql`(now() at time zone 'Asia/Kolkata')::date` as unknown as string, path })
      .onConflictDoUpdate({ target: [t.pageViews.day, t.pageViews.path], set: { views: sql`${t.pageViews.views} + 1` } });
  } catch { /* Statistics are never worth an error for the visitor. */ }
  return done;
}
