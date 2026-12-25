import fs from "node:fs/promises";
import path from "node:path";
import { eq, sql } from "drizzle-orm";
import { areas, levels } from "../lib/site";
import { latestCheck, type SeedCountry, type SeedScholarship, type SeedUniversity } from "../content/seed/types";
import { db, t } from "./index";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
const clean = <T extends object>(row: T) => Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null && v !== undefined)) as T;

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
 * overwrite = false adds missing rows only, which keeps edits made in the admin panel.
 * The relationship column is never written: research cannot establish a partnership.
 */
export async function importResearch(tx: Tx, dir: string, overwrite: boolean) {
  const warnings: string[] = [];
  const countries = await read<SeedCountry>(dir, "countries.json");
  for (const [i, row] of countries.entries()) {
    const values = { ...clean(row), checkedOn: latestCheck(row.sources ?? []), sortOrder: (i + 1) * 10, updatedAt: new Date() };
    const q = tx.insert(t.countries).values(values);
    await (overwrite ? q.onConflictDoUpdate({ target: t.countries.slug, set: values }) : q.onConflictDoNothing());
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
    const { slug, name, city, website, overview, intakes, tuitionMin, tuitionMax, currency, tuitionNote, entryRequirements, englishRequirements, deadlines, scholarships, sources } = row;
    const values = {
      ...clean({ slug, name, city, website, overview, intakes, currency, tuitionNote, entryRequirements, englishRequirements, deadlines, scholarships, sources }),
      tuitionMin, tuitionMax, countryId, levels: known(row.levels, levels, "level"), areas: known(row.areas, areas, "subject"),
      checkedOn: latestCheck(sources ?? []), updatedAt: new Date(),
    };
    const q = tx.insert(t.universities).values(values);
    const [saved] = await (overwrite ? q.onConflictDoUpdate({ target: t.universities.slug, set: values }) : q.onConflictDoNothing()).returning({ id: t.universities.id });
    if (!saved) continue;
    await tx.delete(t.programmes).where(eq(t.programmes.universityId, saved.id));
    const valid = (programmes ?? []).filter((p) => p.title && p.area in areas && p.level in levels);
    if (valid.length) await tx.insert(t.programmes).values(valid.map((p) => ({ universityId: saved.id, title: p.title, area: p.area, level: p.level, duration: p.duration ?? "", url: p.url ?? "" })));
  }

  const scholarships = await read<SeedScholarship>(dir, "scholarships.json");
  for (const { countrySlug, ...row } of scholarships) {
    const values = { ...clean(row), countryId: countrySlug ? ids.get(countrySlug) ?? null : null, updatedAt: new Date() };
    const q = tx.insert(t.scholarships).values(values);
    await (overwrite ? q.onConflictDoUpdate({ target: t.scholarships.slug, set: values }) : q.onConflictDoNothing());
  }
  const [{ n }] = (await tx.execute<{ n: number }>(sql`select count(*)::int as n from universities`)).rows;
  return { countries: countries.length, universities: universities.length, scholarships: scholarships.length, universitiesInDatabase: n, warnings };
}
