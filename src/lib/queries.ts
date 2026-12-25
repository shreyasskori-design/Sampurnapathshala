import "server-only";
import { and, arrayContains, asc, count, desc, eq, gt, ilike, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { databaseKey, db, t } from "@/db";
import { areas, levels, months } from "./site";

/** Public reads are cached and cleared together whenever an admin saves something. */
const cached = <A extends unknown[], R>(name: string, fn: (...args: A) => Promise<R>) =>
  unstable_cache(fn, [databaseKey, name], { tags: ["content"], revalidate: 600 });

export const listCountries = cached("countries", () =>
  db.select({
    slug: t.countries.slug, name: t.countries.name, capital: t.countries.capital, summary: t.countries.summary, currency: t.countries.currency,
    imageUrl: t.countries.imageUrl, tuition: t.countries.tuition, updatedAt: t.countries.updatedAt,
    universities: sql<number>`(select count(*)::int from universities u where u.country_id = ${sql.raw('"countries"."id"')} and u.published)`,
  }).from(t.countries).where(eq(t.countries.published, true)).orderBy(asc(t.countries.sortOrder)));

export const getCountry = cached("country", async (slug: string) =>
  (await db.select().from(t.countries).where(and(eq(t.countries.slug, slug), eq(t.countries.published, true))))[0] ?? null);

const cardFields = {
  id: t.universities.id, slug: t.universities.slug, name: t.universities.name, city: t.universities.city, country: t.countries.name, countrySlug: t.countries.slug,
  relationship: t.universities.relationship, levels: t.universities.levels, areas: t.universities.areas, intakes: t.universities.intakes,
  tuitionMin: t.universities.tuitionMin, tuitionMax: t.universities.tuitionMax, currency: t.universities.currency, tuitionNote: t.universities.tuitionNote, imageUrl: t.universities.imageUrl,
};
const visible = and(eq(t.universities.published, true), eq(t.countries.published, true));
const cards = () => db.select(cardFields).from(t.universities).innerJoin(t.countries, eq(t.countries.id, t.universities.countryId)).$dynamic();
export type UniversityCardData = Awaited<ReturnType<typeof searchUniversities>>["rows"][number];

export type UniversityFilters = Partial<Record<"q" | "country" | "city" | "area" | "level" | "intake" | "currency" | "maxFee" | "status" | "page", string>>;
const PAGE = 12;
const like = (value: string) => `%${value.replace(/[\\%_]/g, "\\$&")}%`;

export async function searchUniversities(f: UniversityFilters) {
  const where: (SQL | undefined)[] = [visible];
  const q = f.q?.trim().slice(0, 80);
  if (q) {
    const matchingAreas = Object.entries(areas).filter(([, n]) => n.toLowerCase().includes(q.toLowerCase())).map(([k]) => k);
    where.push(or(ilike(t.universities.name, like(q)), ilike(t.universities.city, like(q)), ilike(t.countries.name, like(q)),
      sql`exists (select 1 from programmes p where p.university_id = ${t.universities.id} and p.title ilike ${like(q)})`,
      ...matchingAreas.map((a) => arrayContains(t.universities.areas, [a]))));
  }
  if (f.country) where.push(eq(t.countries.slug, f.country));
  if (f.city) where.push(eq(t.universities.city, f.city));
  if (f.area && f.area in areas) where.push(arrayContains(t.universities.areas, [f.area]));
  if (f.level && f.level in levels) where.push(arrayContains(t.universities.levels, [f.level]));
  if (f.intake && (months as readonly string[]).includes(f.intake)) where.push(arrayContains(t.universities.intakes, [f.intake]));
  // Fees are compared within one currency only, so no exchange rate is implied.
  const max = Number(f.maxFee);
  if (f.currency && f.maxFee && Number.isFinite(max) && max >= 0 && max < 1e8) where.push(eq(t.universities.currency, f.currency), lte(sql`coalesce(${t.universities.tuitionMin}, ${t.universities.tuitionMax})`, Math.round(max)));
  if (f.status === "partner" || f.status === "guidance" || f.status === "discussion") where.push(eq(t.universities.relationship, f.status));
  const [{ total }] = await db.select({ total: count() }).from(t.universities).innerJoin(t.countries, eq(t.countries.id, t.universities.countryId)).where(and(...where));
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(f.page)) || 1));
  const rows = await cards().where(and(...where)).orderBy(desc(t.universities.featured), asc(t.universities.name)).limit(PAGE).offset((page - 1) * PAGE);
  return { rows, total, page, pages };
}

export const universityFacets = cached("facets", async () => {
  const [cities, currencies, statuses] = await Promise.all([
    db.selectDistinct({ city: t.universities.city, country: t.countries.slug }).from(t.universities).innerJoin(t.countries, eq(t.countries.id, t.universities.countryId)).where(visible).orderBy(asc(t.universities.city)),
    db.selectDistinct({ currency: t.universities.currency }).from(t.universities).where(and(eq(t.universities.published, true), sql`coalesce(${t.universities.tuitionMin}, ${t.universities.tuitionMax}) is not null and ${t.universities.currency} <> ''`)),
    db.select({ status: t.universities.relationship, n: count() }).from(t.universities).where(eq(t.universities.published, true)).groupBy(t.universities.relationship),
  ]);
  return { cities: cities.filter((c) => c.city), currencies: currencies.map((c) => c.currency).sort(), statuses: Object.fromEntries(statuses.map((s) => [s.status, s.n])) as Record<string, number> };
});

export const listUniversities = cached("university-list", (by: { country?: string; area?: string; status?: "partner" | "guidance" | "discussion" }, limit: number) =>
  cards().where(and(visible, by.country ? eq(t.countries.slug, by.country) : undefined, by.area ? arrayContains(t.universities.areas, [by.area]) : undefined, by.status ? eq(t.universities.relationship, by.status) : undefined))
    .orderBy(desc(t.universities.featured), asc(t.universities.name)).limit(limit));

export const getUniversity = cached("university", async (slug: string) => {
  const [row] = await db.select({ university: t.universities, country: { name: t.countries.name, slug: t.countries.slug } })
    .from(t.universities).innerJoin(t.countries, eq(t.countries.id, t.universities.countryId)).where(and(eq(t.universities.slug, slug), visible));
  if (!row) return null;
  const programmes = await db.select().from(t.programmes).where(eq(t.programmes.universityId, row.university.id)).orderBy(asc(t.programmes.level), asc(t.programmes.title));
  // The evidence note is internal and must not leave the server.
  return { ...row, university: { ...row.university, partnerEvidence: "" }, programmes };
});

export const listCourses = cached("courses", () => db.select().from(t.courses).where(eq(t.courses.published, true)).orderBy(asc(t.courses.sortOrder)));
export const getCourse = cached("course", async (slug: string) =>
  (await db.select().from(t.courses).where(and(eq(t.courses.slug, slug), eq(t.courses.published, true))))[0] ?? null);
export const listProgrammes = cached("programmes", (area: string, limit: number) =>
  db.select({ id: t.programmes.id, title: t.programmes.title, level: t.programmes.level, duration: t.programmes.duration, university: t.universities.name, slug: t.universities.slug, country: t.countries.name })
    .from(t.programmes).innerJoin(t.universities, eq(t.universities.id, t.programmes.universityId)).innerJoin(t.countries, eq(t.countries.id, t.universities.countryId))
    .where(and(visible, eq(t.programmes.area, area))).orderBy(asc(t.universities.name)).limit(limit));

export const listScholarships = cached("scholarships", (country?: string) =>
  db.select({ id: t.scholarships.id, slug: t.scholarships.slug, name: t.scholarships.name, provider: t.scholarships.provider, level: t.scholarships.level, amount: t.scholarships.amount, deadline: t.scholarships.deadline, eligibility: t.scholarships.eligibility, url: t.scholarships.url, checkedOn: t.scholarships.checkedOn, country: t.countries.name, countrySlug: t.countries.slug })
    .from(t.scholarships).leftJoin(t.countries, eq(t.countries.id, t.scholarships.countryId))
    .where(and(eq(t.scholarships.published, true), country ? or(eq(t.countries.slug, country), isNull(t.scholarships.countryId)) : undefined)).orderBy(asc(t.countries.sortOrder), asc(t.scholarships.name)));

const live = () => and(eq(t.articles.published, true), lte(t.articles.publishedAt, sql`now()`));
export const listArticles = cached("articles", (category?: string) =>
  db.select({ slug: t.articles.slug, title: t.articles.title, category: t.articles.category, excerpt: t.articles.excerpt, imageUrl: t.articles.imageUrl, publishedAt: t.articles.publishedAt, updatedAt: t.articles.updatedAt, words: sql<number>`array_length(regexp_split_to_array(${t.articles.body}, '\\s+'), 1)` })
    .from(t.articles).where(and(live(), category ? eq(t.articles.category, category) : undefined)).orderBy(desc(t.articles.publishedAt), desc(t.articles.id)));
export const getArticle = cached("article", async (slug: string) => (await db.select().from(t.articles).where(and(eq(t.articles.slug, slug), live())))[0] ?? null);
export const readingMinutes = (words: number | null) => Math.max(1, Math.round((words ?? 0) / 200));

const publicEvent = {
  id: t.events.id, slug: t.events.slug, title: t.events.title, kind: t.events.kind, summary: t.events.summary, body: t.events.body, startsAt: t.events.startsAt, endsAt: t.events.endsAt,
  mode: t.events.mode, location: t.events.location, capacity: t.events.capacity, isDemo: t.events.isDemo, updatedAt: t.events.updatedAt,
};
export const listEvents = cache((past = false) =>
  db.select(publicEvent).from(t.events).where(and(eq(t.events.published, true), past ? lte(t.events.startsAt, sql`now()`) : gt(t.events.startsAt, sql`now()`)))
    .orderBy(past ? desc(t.events.startsAt) : asc(t.events.startsAt)).limit(30));
export const getEvent = cache(async (slug: string) => {
  const [event] = await db.select(publicEvent).from(t.events).where(and(eq(t.events.slug, slug), eq(t.events.published, true)));
  if (!event) return null;
  const [{ taken }] = await db.select({ taken: count() }).from(t.eventRegistrations).where(eq(t.eventRegistrations.eventId, event.id));
  return { ...event, full: event.capacity != null && taken >= event.capacity };
});

/** Real testimonials appear only with recorded permission. Samples are used only while there are none. */
export const listTestimonials = cached("testimonials", async () => {
  const rows = await db.select().from(t.testimonials).where(and(eq(t.testimonials.published, true), or(eq(t.testimonials.isDemo, true), eq(t.testimonials.permissionOnFile, true)))).orderBy(asc(t.testimonials.sortOrder));
  const real = rows.filter((r) => !r.isDemo);
  return real.length ? real : rows;
});

