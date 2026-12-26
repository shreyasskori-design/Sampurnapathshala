import { describe, expect, it } from "vitest";
import { bengaluruPages } from "@/content/bengaluru-pages";

describe("country pages for Bengaluru", () => {
  it.each(bengaluruPages)("$path fits a search result and names its sources", (page) => {
    expect(page.title.length).toBeLessThanOrEqual(60);
    expect(page.description.length).toBeGreaterThan(110);
    expect(page.description.length).toBeLessThanOrEqual(158);
    expect(page.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(page.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
  });
  it("keeps visas out of the text that advertisements lead to", () => {
    const uk = bengaluruPages.find((p) => p.country === "united-kingdom")!;
    expect(JSON.stringify([uk.title, uk.description, uk.lead, uk.facts, uk.nextStart])).not.toMatch(/visa/i);
  });
  it("never promises a visa or calls a university a partner", () => {
    const text = JSON.stringify(bengaluruPages);
    expect(text).not.toMatch(/partner universit|100%|success rate|assured/i);
  });
});
