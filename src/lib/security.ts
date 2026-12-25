import "server-only";
import { createHmac } from "node:crypto";
import { sql } from "drizzle-orm";
import { db, t } from "@/db";
import { SITE_URL } from "./site";

export function appSecret() {
  const secret = process.env.APP_SECRET;
  if (!secret || secret.length < 32) throw new Error("APP_SECRET must be set to at least 32 characters");
  return secret;
}

export function clientIp(headers: Headers) {
  // Hosting proxies append the address they saw, so the last entry is the one a visitor cannot forge.
  const chain = headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  const hops = Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS ?? 1));
  return chain[Math.max(0, chain.length - hops)] ?? headers.get("x-real-ip") ?? "unknown";
}

/** Counts attempts in Postgres so limits survive restarts. Addresses are stored only as keyed hashes. */
export async function rateLimit(scope: string, subject: string, max: number, windowSeconds: number) {
  const key = `${scope}:${createHmac("sha256", appSecret()).update(subject).digest("hex").slice(0, 32)}`;
  const reset = sql`now() + make_interval(secs => ${windowSeconds})`;
  const [row] = await db.insert(t.rateLimits).values({ key, count: 1, resetAt: reset as unknown as Date })
    .onConflictDoUpdate({
      target: t.rateLimits.key,
      set: {
        count: sql`case when ${t.rateLimits.resetAt} < now() then 1 else ${t.rateLimits.count} + 1 end`,
        resetAt: sql`case when ${t.rateLimits.resetAt} < now() then ${reset} else ${t.rateLimits.resetAt} end`,
      },
    }).returning({ count: t.rateLimits.count });
  return row.count <= max;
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
