import { expect, test } from "vitest";
import config from "../../next.config";

test("the build setup is a plain object", () => {
  // Hostinger wraps this object when it builds. A function there loses the redirects, security headers and database files.
  expect(typeof config).toBe("object");
  expect(config.outputFileTracingIncludes?.["/**"]).toContain("./drizzle/**");
  expect(config.headers).toBeTypeOf("function");
  expect(config.redirects).toBeTypeOf("function");
});
