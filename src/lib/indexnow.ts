import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { SITE_URL } from "./site";

/** Public by design: search engines read public/<key>.txt to confirm that the site sent the request. */
export const indexNowKey = "d7b3be7c807a8e7920936076149c31b5";

/** Page addresses and their last change, read from a sitemap. */
export const readSitemap = (xml: string) =>
  Object.fromEntries([...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => [m[1].replace(/&amp;/g, "&"), m[2] ?? ""]));

/**
 * Tells Bing and the other IndexNow search engines about pages that are new or changed since the last time.
 * Google does not take part, and finds changes through the sitemap.
 */
export async function announceChanges() {
  const map = await fetch(`${SITE_URL}/sitemap.xml`, { cache: "no-store" });
  if (!map.ok) throw new Error(`sitemap answered ${map.status}`);
  const pages = readSitemap(await map.text());
  const [row] = await db.select({ value: t.settings.value }).from(t.settings).where(eq(t.settings.key, "indexnow"));
  const sent = (row?.value ?? {}) as Record<string, string>;
  const urlList = Object.keys(pages).filter((url) => sent[url] !== pages[url]);
  if (!urlList.length) return 0;
  const answer = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST", headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE_URL).host, key: indexNowKey, urlList }),
  });
  if (!answer.ok) throw new Error(`IndexNow answered ${answer.status}`);
  const value = { key: "indexnow", value: pages, updatedAt: new Date() };
  await db.insert(t.settings).values(value).onDuplicateKeyUpdate({ set: value });
  return urlList.length;
}
