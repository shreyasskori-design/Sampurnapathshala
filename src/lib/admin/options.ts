import "server-only";
import { asc, desc } from "drizzle-orm";
import { photos } from "@/content/photos";
import { db, t } from "@/db";

/** Choices for the fields that point at other records or uploaded images. */
export async function formOptions() {
  const [countries, universities, media] = await Promise.all([
    db.select({ id: t.countries.id, name: t.countries.name }).from(t.countries).orderBy(asc(t.countries.name)),
    db.select({ id: t.universities.id, name: t.universities.name }).from(t.universities).orderBy(asc(t.universities.name)),
    db.select({ id: t.media.id, filename: t.media.filename }).from(t.media).orderBy(desc(t.media.createdAt)),
  ]);
  return { countries, universities, media: [...media.map((m) => ({ id: `/media/${m.id}`, name: m.filename })), ...photos.map((p) => ({ id: p.src, name: `Supplied with the site: ${p.caption}` }))] };
}
