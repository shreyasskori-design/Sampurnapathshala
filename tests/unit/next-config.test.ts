import fs from "node:fs";
import { expect, test } from "vitest";

test("the build setup is exported as a plain object", () => {
  // Hostinger rewrites this file when it builds. A function there loses the redirects, security headers and database files.
  // Read as text, because importing the rewritten file fails the type check on Hostinger.
  const source = fs.readFileSync("next.config.ts", "utf8");
  expect(source).toMatch(/const nextConfig: NextConfig = \{/);
  expect(source).toMatch(/export default nextConfig;\s*$/);
  expect(source).toContain('"./drizzle/**"');
});
