import type { countries as table, scholarships, universities } from "../../db/schema";

export const latestCheck = (sources: { checkedOn?: string | null }[]) =>
  sources.map((s) => s.checkedOn).filter((d): d is string => !!d).sort().at(-1) ?? null;

export type SeedCountry = Omit<typeof table.$inferInsert, "id">;
export type SeedUniversity = Omit<typeof universities.$inferInsert, "id" | "countryId" | "relationship"> & {
  countrySlug: string; programmes?: { title: string; area: string; level: string; duration?: string | null; url?: string | null }[];
};
export type SeedScholarship = Omit<typeof scholarships.$inferInsert, "id" | "countryId"> & { countrySlug: string | null };
