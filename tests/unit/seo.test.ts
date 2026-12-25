import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { indexNowKey, readSitemap } from "@/lib/indexnow";
import { openingHoursLd, pageMeta } from "@/lib/seo";
import { mentions, shortName } from "@/lib/site";

describe("search engines", () => {
  it("keeps the brand on short titles only", () => {
    expect(pageMeta("/x", "Contact us", "d").title).toBe("Contact us");
    expect(pageMeta("/x", "Universities in Germany for Indian students: full list", "d").title).toEqual({ absolute: "Universities in Germany for Indian students: full list" });
  });
  it("serves the IndexNow key at the address search engines check", () => expect(fs.readFileSync(`public/${indexNowKey}.txt`, "utf8")).toBe(indexNowKey));
  it("reads pages and dates from a sitemap", () => expect(readSitemap("<urlset><url>\n<loc>https://a.in</loc>\n</url><url>\n<loc>https://a.in/b?x=1&amp;y=2</loc>\n<lastmod>2026-12-26</lastmod>\n</url></urlset>")).toEqual({ "https://a.in": "", "https://a.in/b?x=1&y=2": "2026-12-26" }));
  it("gives search engines opening hours only when the days are clear", () => {
    expect(openingHoursLd("10 am to 6 pm, every day").openingHoursSpecification).toMatchObject({ opens: "10:00", closes: "18:00" });
    expect(openingHoursLd("10 am to 6 pm")).toEqual({});
  });
  it("matches guides to countries by the name students use", () => {
    const uk = { slug: "united-kingdom", name: "United Kingdom" };
    expect(shortName(uk)).toBe("the UK");
    expect(mentions(uk, "UK Graduate visa: 2 years or 18 months?")).toBe(true);
    expect(mentions({ slug: "germany", name: "Germany" }, "UK Graduate visa")).toBe(false);
  });
});
