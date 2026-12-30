import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { articles } from "@/content/seed/articles";
import { parsePost } from "@/db/blog";

const folder = path.join(process.cwd(), "src/content/blog");
const files = fs.readdirSync(folder).filter((f) => f.endsWith(".md"));
const posts = files.map((f) => parsePost(f.slice(0, -3), fs.readFileSync(path.join(folder, f), "utf8")));
const slugs = (file: string) => (JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/content/seed", file), "utf8")) as { slug: string }[]).map((x) => x.slug);
const known = new Set([
  "/study-in-germany-consultants-bangalore", "/study-in-uk-consultants-bangalore", "/study-in-australia-consultants-bangalore", "/contact", "/consultation", "/scholarships", "/universities", "/courses", "/services", "/journey", "/destinations", "/blog",
  ...slugs("countries.json").map((s) => `/destinations/${s}`), ...slugs("universities.json").map((s) => `/universities/${s}`),
  ...[...posts, ...articles].map((p) => `/blog/${p.slug}`),
]);

describe("blog posts", () => {
  it("have different titles", () => expect(new Set([...posts, ...articles].map((p) => p.title)).size).toBe(posts.length + articles.length));
  it.each(posts.map((p) => [p.slug, p] as const))("%s is ready to publish", (slug, p) => {
    expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(p.title.length).toBeLessThanOrEqual(75);
    expect(p.excerpt.length).toBeGreaterThan(80);
    expect(p.excerpt.length).toBeLessThanOrEqual(190);
    expect(p.sources.length, "official sources").toBeGreaterThan(0);
    expect(p.body.split(/\s+/).length, "words").toBeGreaterThan(400);
    expect(p.body, "headings start at ##").not.toMatch(/^# /m);
    if (p.imageUrl) { expect(fs.existsSync(path.join(process.cwd(), "public", p.imageUrl))).toBe(true); expect(p.imageCredit).toBeTruthy(); }
    const links = [...p.body.matchAll(/\]\((\/[^)#?]*)/g)].map((m) => m[1]);
    expect(links.length, "links to our own pages").toBeGreaterThan(0);
    expect(links.filter((l) => !known.has(l) && !l.startsWith("/courses/"))).toEqual([]);
  });
});
