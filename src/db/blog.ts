import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { articleCategories } from "../lib/site";
import { t, type Tx } from "./index";

export const blogFolder = path.join(process.cwd(), "src/content/blog");

/** Reads one post: "key: value" lines between two --- lines, then Markdown. "source" may repeat, as "label | address". */
export function parsePost(slug: string, file: string) {
  const parts = file.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]+)$/);
  if (!parts) throw new Error(`${slug}: the details at the top are missing`);
  const lines = parts[1].split("\n").filter(Boolean).map((line) => {
    const at = line.indexOf(":");
    return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^"(.*)"$/, "$1")] as const;
  });
  const get = (key: string) => lines.find(([k]) => k === key)?.[1] ?? "";
  const publishedAt = new Date(get("published"));
  const checked = publishedAt.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  if (!get("title") || !get("excerpt")) throw new Error(`${slug}: needs a title and an excerpt`);
  if (Number.isNaN(publishedAt.getTime())) throw new Error(`${slug}: the published date is not valid`);
  if (!(articleCategories as readonly string[]).includes(get("category"))) throw new Error(`${slug}: unknown category ${get("category")}`);
  const sources = lines.filter(([k]) => k === "source").map(([, v]) => {
    const [label, url] = v.split(" | ");
    if (!url?.startsWith("https://")) throw new Error(`${slug}: a source needs "label | https address"`);
    return { label, url, checkedOn: get("checked") || checked };
  });
  return { slug, title: get("title"), category: get("category"), excerpt: get("excerpt"), body: parts[2].trim(), imageUrl: get("image") || null, imageCredit: get("credit") || null, sources, published: true, publishedAt };
}

export async function readPosts(folder = blogFolder) {
  const files = (await fs.readdir(folder)).filter((f) => f.endsWith(".md")).sort();
  return Promise.all(files.map(async (f) => {
    const file = await fs.readFile(path.join(folder, f), "utf8");
    return { ...parsePost(f.slice(0, -3), file), hash: createHash("sha256").update(file).digest("hex").slice(0, 16) };
  }));
}

/**
 * Publishes new post files, and updates a post when its file has changed.
 * An unchanged file is never loaded twice, so edits and deletions made in the dashboard stay.
 */
export async function syncBlog(tx: Tx, folder = blogFolder) {
  const [row] = await tx.select({ value: t.settings.value }).from(t.settings).where(eq(t.settings.key, "blog"));
  const loaded = { ...(row?.value as Record<string, string> | undefined) };
  let changed = 0;
  for (const { hash, ...post } of await readPosts(folder)) {
    if (loaded[post.slug] === hash) continue;
    const updatedAt = loaded[post.slug] ? new Date() : post.publishedAt;
    if (loaded[post.slug]) await tx.update(t.articles).set({ ...post, updatedAt }).where(eq(t.articles.slug, post.slug));
    else await tx.insert(t.articles).ignore().values({ ...post, updatedAt });
    loaded[post.slug] = hash;
    changed++;
  }
  if (!changed) return;
  const value = { key: "blog", value: loaded, updatedAt: new Date() };
  await tx.insert(t.settings).values(value).onDuplicateKeyUpdate({ set: value });
}
