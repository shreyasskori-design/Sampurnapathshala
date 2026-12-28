import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { areas, levels, months } from "../lib/site";
import type { SeedUniversity } from "../content/seed/types";
import { t, type Tx } from "./index";

export const programmesFolder = path.join(process.cwd(), "src/content/programmes");

/** title, subject, level, length, page, start months, tuition fee for international students */
type Row = [string, string, string, string, string, string[], string];
/** "courses" are named courses from the university's own site. "subjects" are the subjects of the degrees it awards, from an official register. */
export type ProgrammeFile = { kind: "courses" | "subjects"; source: string; sourceUrl: string; checkedOn: string; programmes: Row[] };

export function parseProgrammes(slug: string, text: string): ProgrammeFile {
  const file = JSON.parse(text) as ProgrammeFile;
  if (!/^\d{4}-\d\d-\d\d$/.test(file.checkedOn) || !file.sourceUrl.startsWith("https://")) throw new Error(`${slug}: needs a source and the date it was checked`);
  for (const [title, area, level, , url, starts, tuition] of file.programmes) {
    if (!title || title.length > 255 || !(area in areas) || !(level in levels)) throw new Error(`${slug}: cannot use ${title}`);
    if (url && !url.startsWith("https://")) throw new Error(`${slug}: the address of ${title} must start with https`);
    if (starts.some((m) => !(months as readonly string[]).includes(m))) throw new Error(`${slug}: unknown start month for ${title}`);
    if (tuition.length > 120) throw new Error(`${slug}: the tuition fee of ${title} is too long`);
  }
  return file;
}

export async function readProgrammes(folder = programmesFolder) {
  const names = (await fs.readdir(folder)).filter((f) => f.endsWith(".json")).sort();
  return Promise.all(names.map(async (f) => {
    const text = await fs.readFile(path.join(folder, f), "utf8"), slug = f.slice(0, -5);
    return { slug, ...parseProgrammes(slug, text), hash: createHash("sha256").update(text).digest("hex").slice(0, 16) };
  }));
}

/**
 * Loads a university's course list when its file is new or has changed.
 * It replaces what an earlier file loaded and the few examples from the first launch, and keeps every course that staff added or edited.
 */
export async function syncProgrammes(tx: Tx, folder = programmesFolder) {
  const [row] = await tx.select({ value: t.settings.value }).from(t.settings).where(eq(t.settings.key, "programmes"));
  const loaded = { ...(row?.value as Record<string, string> | undefined) };
  const changed = (await readProgrammes(folder)).filter((f) => loaded[f.slug] !== f.hash);
  if (!changed.length) return;
  const examples = new Map((JSON.parse(await fs.readFile(path.join(process.cwd(), "src/content/seed/universities.json"), "utf8")) as SeedUniversity[]).map((u) => [u.slug, (u.programmes ?? []).map((p) => p.title)]));
  const known = new Map((await tx.select({ id: t.universities.id, slug: t.universities.slug, intakes: t.universities.intakes, levels: t.universities.levels, areas: t.universities.areas, sources: t.universities.sources, checkedOn: t.universities.checkedOn }).from(t.universities)).map((u) => [u.slug, u]));
  for (const f of changed) {
    const u = known.get(f.slug);
    if (!u) continue;
    const mine = eq(t.programmes.universityId, u.id), old = examples.get(f.slug) ?? [];
    await tx.delete(t.programmes).where(and(mine, isNotNull(t.programmes.researchedOn)));
    if (old.length && !loaded[f.slug]) await tx.delete(t.programmes).where(and(mine, isNull(t.programmes.researchedOn), inArray(t.programmes.title, old)));
    const kept = new Set((await tx.select({ title: t.programmes.title, level: t.programmes.level }).from(t.programmes).where(mine)).map((p) => `${p.level} ${p.title.toLowerCase()}`));
    const rows = f.programmes.filter(([title, , level]) => !kept.has(`${level} ${title.toLowerCase()}`))
      .map(([title, area, level, duration, url, intakes, tuition]) => ({ universityId: u.id, title, area, level, duration, url, intakes, tuition, researchedOn: f.checkedOn }));
    for (let i = 0; i < rows.length; i += 500) await tx.insert(t.programmes).values(rows.slice(i, i + 500));
    const starts = new Set([...u.intakes, ...f.programmes.flatMap((p) => p[5])]);
    await tx.update(t.universities).set({
      intakes: months.filter((m) => starts.has(m)), levels: [...new Set([...u.levels, ...f.programmes.map((p) => p[2])])], areas: [...new Set([...u.areas, ...f.programmes.map((p) => p[1])])],
      sources: [...u.sources.filter((s) => s.url !== f.sourceUrl), { label: f.source, url: f.sourceUrl, checkedOn: f.checkedOn }],
      checkedOn: !u.checkedOn || u.checkedOn < f.checkedOn ? f.checkedOn : u.checkedOn, updatedAt: new Date(),
    }).where(eq(t.universities.id, u.id));
    loaded[f.slug] = f.hash;
  }
  const value = { key: "programmes", value: loaded, updatedAt: new Date() };
  await tx.insert(t.settings).values(value).onDuplicateKeyUpdate({ set: value });
}
