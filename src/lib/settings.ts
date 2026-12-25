import "server-only";
import { unstable_cache } from "next/cache";
import { databaseKey, db, t } from "@/db";
import { defaultSettings, type Settings } from "./site";

export const getSettings = unstable_cache(
  async (): Promise<Settings> => {
    const rows = await db.select().from(t.settings);
    const merged = structuredClone(defaultSettings) as Record<string, Record<string, unknown>>;
    for (const row of rows) if (row.key in merged) Object.assign(merged[row.key], row.value);
    return merged as unknown as Settings;
  },
  [databaseKey, process.env.BUILD_STAMP ?? "", "settings"],
  { tags: ["content"], revalidate: 600 },
);
