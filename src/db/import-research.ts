import fs from "node:fs/promises";
import path from "node:path";
import { count, eq } from "drizzle-orm";
import { areas, levels } from "../lib/site";
import { latestCheck, type SeedCountry, type SeedScholarship, type SeedUniversity } from "../content/seed/types";
import { t, type Tx } from "./index";

const clean = <T extends object>(row: T) => Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null && v !== undefined)) as T;

const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];

async function read<T>(dir: string, file: string): Promise<T[]> {
  try {
    return JSON.parse(await fs.readFile(path.join(dir, file), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw new Error(`${file}: ${(error as Error).message}`);
  }
}

/**
 * Loads researched countries, universities and scholarships.
 * overwrite = false adds missing rows, and newly researched levels and subjects to existing universities.
 * Everything else stays as edited in the admin panel.
 * The relationship column is never written: research cannot establish a partnership.
 */
export async function importResearch(tx: Tx, dir: string, overwrite: boolean) {
  const warnings: string[] = [];
  const countries = await read<SeedCountry>(dir, "countries.json");
  for (const [i, row] of countries.entries()) {
    const values = { ...clean(row), checkedOn: latestCheck(row.sources ?? []), sortOrder: (i + 1) * 10, updatedAt: new Date() };
    await (overwrite ? tx.insert(t.countries).values(values).onDuplicateKeyUpdate({ set: values }) : tx.insert(t.countries).ignore().values(values));
  }
  const ids = new Map((await tx.select({ id: t.countries.id, slug: t.countries.slug }).from(t.countries)).map((c) => [c.slug, c.id]));

  const universities = await read<SeedUniversity>(dir, "universities.json");
  for (const { countrySlug, programmes, ...row } of universities) {
    const countryId = ids.get(countrySlug);
    if (!countryId) { warnings.push(`${row.name}: unknown country ${countrySlug}`); continue; }
    const known = (list: string[] | undefined, allowed: object, kind: string) => (list ?? []).filter((x) => {
      if (x in allowed) return true;
      warnings.push(`${row.name}: unknown ${kind} ${x}`);
      return false;
    });
    const { slug, name, city, website, overview, intakes, tuitionMin, tuitionMax, currency, tuitionNote, entryRequirements, englishRequirements, deadlines, scholarships, sources, partnerEvidence } = row;
    const values = {
      ...clean({ slug, name, city, website, overview, intakes, currency, tuitionNote, entryRequirements, englishRequirements, deadlines, scholarships, sources, partnerEvidence }),
      tuitionMin, tuitionMax, countryId, levels: known(row.levels, levels, "level"), areas: known(row.areas, areas, "subject"),
      checkedOn: latestCheck(sources ?? []), updatedAt: new Date(),
    };
    const [before] = await tx.select({ id: t.universities.id, levels: t.universities.levels, areas: t.universities.areas }).from(t.universities).where(eq(t.universities.slug, slug));
    if (before && !overwrite) {
      const extra = { levels: union(before.levels, values.levels), areas: union(before.areas, values.areas) };
      if (extra.levels.length > before.levels.length || extra.areas.length > before.areas.length)
        await tx.update(t.universities).set(extra).where(eq(t.universities.id, before.id));
      continue;
    }
    if (before) await tx.update(t.universities).set(values).where(eq(t.universities.id, before.id));
    const saved = before ?? (await tx.insert(t.universities).values(values).$returningId())[0];
    await tx.delete(t.programmes).where(eq(t.programmes.universityId, saved.id));
    const valid = (programmes ?? []).filter((p) => p.title && p.area in areas && p.level in levels);
    if (valid.length) await tx.insert(t.programmes).values(valid.map((p) => ({ universityId: saved.id, title: p.title, area: p.area, level: p.level, duration: p.duration ?? "", url: p.url ?? "" })));
  }

  const scholarships = await read<SeedScholarship>(dir, "scholarships.json");
  for (const { countrySlug, ...row } of scholarships) {
    const values = { ...clean(row), countryId: countrySlug ? ids.get(countrySlug) ?? null : null, updatedAt: new Date() };
    await (overwrite ? tx.insert(t.scholarships).values(values).onDuplicateKeyUpdate({ set: values }) : tx.insert(t.scholarships).ignore().values(values));
  }
  const [{ n }] = await tx.select({ n: count() }).from(t.universities);
  return { countries: countries.length, universities: universities.length, scholarships: scholarships.length, universitiesInDatabase: n, warnings };
}
