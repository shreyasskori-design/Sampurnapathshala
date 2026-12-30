import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { bengaluruPages } from "@/content/bengaluru-pages";

describe("country pages with local steps", () => {
  it.each(bengaluruPages)("$path fits a search result and names its sources", (page) => {
    expect(page.title.length).toBeLessThanOrEqual(60);
    expect(page.description.length).toBeGreaterThan(110);
    expect(page.description.length).toBeLessThanOrEqual(158);
    expect(page.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(page.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
  });
  it("keeps visas out of the text that advertisements lead to", () => {
    for (const p of bengaluruPages.filter((b) => b.nextStart)) expect(JSON.stringify([p.title, p.description, p.lead, p.facts, p.nextStart])).not.toMatch(/visa/i);
  });
  it("writes the pages for all of India without tying them to one city", () => {
    for (const p of bengaluruPages.filter((b) => b.allIndia)) expect(`${p.path} ${p.title} ${JSON.stringify(p.local)}`).not.toMatch(/bangalore|bengaluru/i);
  });
  it("links only to guides that exist", () => {
    const seeded = fs.readFileSync("src/content/seed/articles.ts", "utf8");
    for (const { href } of bengaluruPages.flatMap((p) => p.guides).filter((g) => g.href.startsWith("/blog/"))) {
      const slug = href.replace("/blog/", "");
      expect(fs.existsSync(`src/content/blog/${slug}.md`) || seeded.includes(slug), slug).toBe(true);
    }
  });
  it("never promises a visa or calls a university a partner", () => {
    const text = JSON.stringify(bengaluruPages);
    expect(text).not.toMatch(/partner universit|100%|success rate|assured/i);
  });
});
