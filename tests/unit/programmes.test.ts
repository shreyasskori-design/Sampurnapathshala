import { describe, expect, it } from "vitest";
import seed from "@/content/seed/universities.json";
import { parseProgrammes, readProgrammes } from "@/db/programmes";

const file = (row: unknown[]) => JSON.stringify({ kind: "courses", source: "Site", sourceUrl: "https://example.ac.uk/", checkedOn: "2026-12-28", programmes: [row] });

describe("course lists", () => {
  it("are all readable, belong to a listed university and never mention application charges", async () => {
    const files = await readProgrammes(), slugs = new Set(seed.map((u) => u.slug));
    expect(files.length).toBeGreaterThan(250);
    for (const f of files) {
      expect(slugs.has(f.slug), f.slug).toBe(true);
      expect(f.programmes.length, f.slug).toBeGreaterThan(0);
      const keys = f.programmes.map((p) => `${p[2]} ${p[0].toLowerCase()}`);
      expect(new Set(keys).size, f.slug).toBe(keys.length);
      expect(JSON.stringify(f).toLowerCase(), f.slug).not.toContain("application fee");
    }
  });
  it("are refused when a value is not one the site knows", () => {
    expect(parseProgrammes("a", file(["MSc Law", "law", "postgraduate", "1 year", "https://example.ac.uk/law", ["January"], "£18,000"])).programmes).toHaveLength(1);
    expect(() => parseProgrammes("a", file(["MSc Law", "law", "postgraduate", "", "", ["Autumn"], ""]))).toThrow("start month");
    expect(() => parseProgrammes("a", file(["MSc Law", "magic", "postgraduate", "", "", [], ""]))).toThrow("cannot use");
    expect(() => parseProgrammes("a", file(["MSc Law", "law", "postgraduate", "", "http://example.ac.uk", [], ""]))).toThrow("https");
  });
});
