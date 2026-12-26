import type { MetadataRoute } from "next";
import { and, eq, exists, ne, or } from "drizzle-orm";
import { bengaluruPages } from "@/content/bengaluru-pages";
import { db, t } from "@/db";
import { listArticles, listCountries, listCourses, listEvents, listLegalPages, listTestimonials } from "@/lib/queries";
import { COUNTRY_LIST_MIN, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [countries, courses, articles, events, legal, stories, universities] = await Promise.all([
    listCountries(), listCourses(), listArticles(), listEvents(), listLegalPages(), listTestimonials(),
    db.select({ slug: t.universities.slug, updatedAt: t.universities.updatedAt }).from(t.universities).innerJoin(t.countries, eq(t.countries.id, t.universities.countryId)).where(and(eq(t.universities.published, true), eq(t.countries.published, true),
        or(ne(t.universities.entryRequirements, ""), exists(db.select({ id: t.programmes.id }).from(t.programmes).where(eq(t.programmes.universityId, t.universities.id)))))),
  ]);
  const rows = (base: string, list: { slug: string; updatedAt: Date | string }[]) => list.map((r) => ({ url: `${SITE_URL}/${base}/${r.slug}`, lastModified: new Date(r.updatedAt) }));
  return [
    ...["", "/about", "/destinations", "/universities", "/courses", "/services", "/journey", ...(stories.length ? ["/student-stories"] : []), "/scholarships", "/blog", "/events", "/contact", "/consultation", "/study-abroad-consultants-bangalore", ...bengaluruPages.map((p) => p.path)].map((p) => ({ url: `${SITE_URL}${p}` })),
    ...rows("destinations", countries), ...rows("destinations", countries.filter((c) => c.universities >= COUNTRY_LIST_MIN)).map((r) => ({ ...r, url: `${r.url}/universities` })), ...rows("universities", universities), ...rows("courses", courses), ...rows("blog", articles),
    ...rows("events", events), ...legal.filter((p) => p.reviewed).map((p) => ({ url: `${SITE_URL}/legal/${p.slug}` })),
  ];
}
