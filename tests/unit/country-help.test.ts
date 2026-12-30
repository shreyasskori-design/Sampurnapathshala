import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { helpPages } from "@/content/country-help";

describe("country pages for students across India", () => {
  it.each(helpPages)("$path fits a search result and names its sources", (page) => {
    expect(page.title.length).toBeLessThanOrEqual(60);
    expect(page.description.length).toBeGreaterThan(110);
    expect(page.description.length).toBeLessThanOrEqual(158);
    expect(page.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(page.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
  });
  it("keeps visas out of the text that advertisements lead to", () => {
    for (const p of helpPages.filter((b) => b.nextStart)) expect(JSON.stringify([p.title, p.description, p.lead, p.facts, p.nextStart])).not.toMatch(/visa/i);
  });
  it("writes the pages for all of India without tying them to one city", () => {
    for (const p of helpPages) expect(`${p.path} ${p.title} ${p.fromIndia.map((f) => f.title)}`).not.toMatch(/bangalore|bengaluru/i);
  });
  it("links only to guides that exist", () => {
    const seeded = fs.readFileSync("src/content/seed/articles.ts", "utf8");
    for (const { href } of helpPages.flatMap((p) => p.guides).filter((g) => g.href.startsWith("/blog/"))) {
      const slug = href.replace("/blog/", "");
      expect(fs.existsSync(`src/content/blog/${slug}.md`) || seeded.includes(slug), slug).toBe(true);
    }
  });
  it("never promises a visa or calls a university a partner", () => {
    const text = JSON.stringify(helpPages);
    expect(text).not.toMatch(/partner universit|100%|success rate|assured/i);
  });
});
