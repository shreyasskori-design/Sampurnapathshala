import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { and, eq, gt, lt, ne } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, t } from "@/db";
import { appSecret } from "./security";

const COOKIE = process.env.NODE_ENV === "production" ? "__Host-sp_session" : "sp_session";
const SESSION_HOURS = 12;
const DEVICE = process.env.NODE_ENV === "production" ? "__Host-sp_device" : "sp_device";
const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export type Role = (typeof t.roles)[number];
export type Permission = "leads" | "leads.export" | "performance" | "content" | "site" | "users" | "system";

/** One place that decides who may do what. Pages, actions and exports all check it. */
const permissions: Record<Role, Permission[]> = {
  owner: ["leads", "leads.export", "performance", "content", "site", "users", "system"],
  admin: ["leads", "leads.export", "performance", "content", "site", "system"],
  counsellor: ["leads"],
  editor: ["content"],
};
export const can = (role: Role, permission: Permission) => permissions[role].includes(permission);

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3_600_000);
  await db.delete(t.sessions).where(lt(t.sessions.expiresAt, new Date()));
  await db.insert(t.sessions).values({ tokenHash: digest(token), userId, expiresAt });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: expiresAt });
}

export async function destroySession() {
  const jar = await cookies();
  // Signing out also stops the alerts on this device.
  await forgetDevice();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(t.sessions).where(eq(t.sessions.tokenHash, digest(token)));
  jar.delete({ name: COOKIE, path: "/", secure: process.env.NODE_ENV === "production" });
}

/* ---------- Devices that receive alerts ---------- */
export const deviceId = async () => (await cookies()).get(DEVICE)?.value;
export async function rememberDevice(id: string) {
  (await cookies()).set(DEVICE, id, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 400 * 86_400 });
}
export async function forgetDevice() {
  const id = await deviceId();
  if (!id) return;
  await db.delete(t.pushDevices).where(eq(t.pushDevices.id, id));
  (await cookies()).delete({ name: DEVICE, path: "/", secure: process.env.NODE_ENV === "production" });
}

/** Signs a user out everywhere, optionally keeping the session making the request. */
export async function endSessions(userId: number, keepCurrent = false) {
  const token = keepCurrent ? (await cookies()).get(COOKIE)?.value : undefined;
  await db.delete(t.sessions).where(and(eq(t.sessions.userId, userId), token ? ne(t.sessions.tokenHash, digest(token)) : undefined));
  // A lost phone must not keep receiving student names.
  const device = keepCurrent ? await deviceId() : undefined;
  await db.delete(t.pushDevices).where(and(eq(t.pushDevices.userId, userId), device ? ne(t.pushDevices.id, device) : undefined));
}

export const currentUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select({ id: t.users.id, name: t.users.name, email: t.users.email, role: t.users.role, mustChangePassword: t.users.mustChangePassword })
    .from(t.sessions).innerJoin(t.users, eq(t.users.id, t.sessions.userId))
    .where(and(eq(t.sessions.tokenHash, digest(token)), gt(t.sessions.expiresAt, new Date()), eq(t.users.active, true)));
  return row ?? null;
});

/** A dashboard address to return to after signing in. Anything else, such as another website, becomes the overview. */
export const safeNext = (path: string) => (/^\/admin(?:\/(?!login|export)[\w/-]*)?(?:\?[\w=&%+.-]*)?$/.test(path) ? path : "/admin");

export async function requireUser(permission?: Permission, allowPasswordChange = false) {
  const user = await currentUser();
  if (!user) {
    const next = safeNext((await headers()).get("x-path") ?? "");
    redirect(next === "/admin" ? "/admin/login" : `/admin/login?next=${encodeURIComponent(next)}`);
  }
  if (user.mustChangePassword && !allowPasswordChange) redirect("/admin/account?first=1");
  if (permission && !can(user.role, permission)) redirect("/admin?denied=1");
  return user;
}

export async function audit(userId: number | null, action: string, target = "") {
  await db.insert(t.auditLog).values({ userId, action, target: target.slice(0, 300) });
}

/* ---------- Reset links ---------- */
export const RESET_MINUTES = 30;
/** The old password hash is part of the signature, so a link stops working once it, or any other password change, has been used. */
const signReset = (userId: number, expires: number, passwordHash: string) =>
  createHmac("sha256", appSecret()).update(`password-reset:${userId}:${expires}:${passwordHash}`).digest();

export function makeResetToken(user: { id: number; passwordHash: string }) {
  const expires = Date.now() + RESET_MINUTES * 60_000;
  return `${user.id}.${expires}.${signReset(user.id, expires, user.passwordHash).toString("base64url")}`;
}

/** The active account a link belongs to, or null when the link is wrong, used or too old. */
export async function readResetToken(token: string) {
  const [, userId, expires, signature] = /^(\d{1,9})\.(\d{13})\.([\w-]{43})$/.exec(token) ?? [];
  if (!userId || Number(expires) < Date.now()) return null;
  const [user] = await db.select({ id: t.users.id, passwordHash: t.users.passwordHash }).from(t.users).where(and(eq(t.users.id, Number(userId)), eq(t.users.active, true)));
  if (!user || !timingSafeEqual(Buffer.from(signature, "base64url"), signReset(user.id, Number(expires), user.passwordHash))) return null;
  return user;
}
