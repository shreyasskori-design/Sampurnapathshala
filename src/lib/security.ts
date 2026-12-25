import "server-only";
import { createHash, createHmac } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { db, t, transaction, utcNow } from "@/db";
import { SITE_URL } from "./site";

export function appSecret() {
  const secret = process.env.APP_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (secret) throw new Error("APP_SECRET must be at least 32 characters, or left out");
  // The database address holds a password only this server knows, so a key made from it is private too.
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL first");
  return createHash("sha256").update(`sampurna-app-secret:${process.env.DATABASE_URL}`).digest("hex");
}

export function clientIp(headers: Headers) {
  // Hosting proxies append the address they saw, so the last entry is the one a visitor cannot forge.
  const chain = headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  const hops = Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS ?? 1));
  return chain[Math.max(0, chain.length - hops)] ?? headers.get("x-real-ip") ?? "unknown";
}

/** Counts attempts in the database so limits survive restarts. Addresses are stored only as keyed hashes. */
export async function rateLimit(scope: string, subject: string, max: number, windowSeconds: number) {
  const key = `${scope}:${createHmac("sha256", appSecret()).update(subject).digest("hex").slice(0, 32)}`;
  const resetAt = new Date(Date.now() + windowSeconds * 1000);
  const used = await transaction(async (tx) => {
    // MySQL applies these in column order, so the count still sees the old reset time.
    await tx.insert(t.rateLimits).values({ key, count: 1, resetAt }).onDuplicateKeyUpdate({
      set: {
        count: sql`if(${t.rateLimits.resetAt} < ${utcNow}, 1, ${t.rateLimits.count} + 1)`,
        resetAt: sql`if(${t.rateLimits.resetAt} < ${utcNow}, values(${sql.raw("`reset_at`")}), ${t.rateLimits.resetAt})`,
      },
    });
    const [row] = await tx.select({ count: t.rateLimits.count }).from(t.rateLimits).where(eq(t.rateLimits.key, key));
    return row.count;
  });
  return used <= max;
}

export function sameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = request.headers.get("origin");
  if (!origin) return false;
  return origin === SITE_URL || new URL(origin).host === request.headers.get("host");
}

/** Honeypot, minimum fill time and, when configured, Cloudflare Turnstile. */
export async function looksHuman(input: { website: string; startedAt: number; turnstile: string }, ip: string) {
  if (input.website) return false;
  if (!input.startedAt || Date.now() - input.startedAt < 2500) return false;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST", body: new URLSearchParams({ secret, response: input.turnstile, remoteip: ip }), signal: AbortSignal.timeout(5000),
    });
    return ((await response.json()) as { success: boolean }).success;
  } catch (error) {
    // An outage at the checking service must not cost a real enquiry.
    await logError("turnstile", error);
    return true;
  }
}

export async function logError(scope: string, error: unknown) {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  console.error(`[${scope}]`, message);
  try {
    await db.insert(t.errorLog).values({ scope, message: message.slice(0, 1000) });
  } catch { /* The database itself may be the problem; the console line above remains. */ }
}
