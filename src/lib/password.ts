import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 2 ** 16, r = 8, p = 1, KEY = 64;
const derive = (password: string, salt: Buffer, cost = N) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, KEY, { N: cost, r, p, maxmem: 256 * cost * r }, (e, key) => (e ? reject(e) : resolve(key))));

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `scrypt$${N}$${salt.toString("base64")}$${(await derive(password, salt)).toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, cost, salt, key] = stored.split("$");
  if (scheme !== "scrypt") return false;
  const expected = Buffer.from(key, "base64");
  return timingSafeEqual(await derive(password, Buffer.from(salt, "base64"), Number(cost)), expected);
}

export const passwordProblem = (password: string) =>
  password.length < 12 ? "Use at least 12 characters" : password.length > 200 ? "Use fewer than 200 characters" : /^(.)\1+$/.test(password) ? "Choose a less predictable password" : null;
