import { describe, expect, it } from "vitest";
import { distanceFromHome, places } from "@/content/geo";
import { phases, totalSteps } from "@/content/journey";
import { csvCell } from "@/lib/admin/csv";
import { parseForm, publishingRules, toIstInput } from "@/lib/admin/parse";
import type { Field } from "@/lib/admin/resources";
import { enquirySchema, newsletterSchema, normalisePhone } from "@/lib/forms";
import { hashPassword, passwordProblem, verifyPassword } from "@/lib/password";
import { formatFees, isLive } from "@/lib/site";

describe("phone numbers", () => {
  it.each([["98765 43210", "+919876543210"], ["098765-43210", "+919876543210"], ["+91 86183 34698", "+918618334698"], ["919876543210", "+919876543210"], ["+44 7911 123456", "+447911123456"], ["0044 7911 123456", "+447911123456"]])("accepts %s", (a, b) => expect(normalisePhone(a)).toBe(b));
  it.each(["12345", "5876543210", "+91 12345 67890", "phone me", "+1", ""])("refuses %s", (a) => expect(normalisePhone(a)).toBeNull());
});

const base = { name: "Asha Rao", email: " ASHA@Example.com ", phone: "9876543210", consent: true, kind: "general", submissionId: crypto.randomUUID() };
describe("enquiry form", () => {
  it("cleans valid input", () => { const r = enquirySchema.parse(base); expect(r.email).toBe("asha@example.com"); expect(r.phone).toBe("+919876543210"); });
  it("needs consent", () => expect(enquirySchema.safeParse({ ...base, consent: false }).success).toBe(false));
  it("refuses unknown types", () => expect(enquirySchema.safeParse({ ...base, kind: "admin" }).success).toBe(false));
  it("refuses markup in names", () => expect(enquirySchema.safeParse({ ...base, name: "<b>x</b>" }).success).toBe(false));
  it("limits message length", () => expect(enquirySchema.safeParse({ ...base, message: "x".repeat(2001) }).success).toBe(false));
  it("checks newsletter email", () => expect(newsletterSchema.safeParse({ name: "Asha", email: "nope", consent: true }).success).toBe(false));
});

describe("passwords", () => {
  it("verifies only the right password", async () => { const h = await hashPassword("a long enough phrase"); expect(await verifyPassword("a long enough phrase", h)).toBe(true); expect(await verifyPassword("a long enough phrasE", h)).toBe(false); });
  it("sets a minimum", () => { expect(passwordProblem("short")).toBeTruthy(); expect(passwordProblem("aaaaaaaaaaaaaaaa")).toBeTruthy(); expect(passwordProblem("monsoon over bengaluru")).toBeNull(); });
});

describe("CSV export", () => {
  it("defuses formulas", () => { expect(csvCell("=HYPERLINK(1)")).toBe(`"'=HYPERLINK(1)"`); expect(csvCell("+91")).toBe(`"'+91"`); });
  it("escapes quotes", () => expect(csvCell('say "hi"')).toBe('"say ""hi"""'));
});

describe("admin forms", () => {
  const form = (o: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
  it("treats times as Indian time", () => { const f: Field[] = [{ name: "at", label: "At", type: "datetime" }]; const { values } = parseForm(f, form({ at: "2027-03-06T11:00" })); expect((values.at as Date).toISOString()).toBe("2027-03-06T05:30:00.000Z"); expect(toIstInput(values.at as Date)).toBe("2027-03-06T11:00"); });
  it("blocks script links", () => expect(parseForm([{ name: "u", label: "U", type: "url" }], form({ u: "javascript:alert(1)" })).errors.u).toBeTruthy());
  it("needs evidence for a partner", () => { const e = publishingRules("universities", { relationship: "partner" }); expect(e.partnerVerifiedOn && e.partnerEvidence).toBeTruthy(); expect(publishingRules("universities", { relationship: "guidance" })).toEqual({}); });
  it("needs permission for a real story", () => { expect(publishingRules("testimonials", { published: true }).permissionOnFile).toBeTruthy(); expect(publishingRules("testimonials", { published: true, permissionOnFile: true })).toEqual({}); });
  it("keeps a legal page as a draft while points are open", () => { expect(publishingRules("legal", { reviewed: true, body: "Pay within [days to be confirmed]." }).reviewed).toContain("days to be confirmed"); expect(publishingRules("legal", { reviewed: true, body: "See [Services](/services)." })).toEqual({}); });
  it("shows banners only between their dates", () => { const at = Date.parse("2027-01-10T00:00:00Z"); expect(isLive({ startsAt: null, endsAt: null }, at)).toBe(true); expect(isLive({ startsAt: "2027-01-11T00:00:00Z", endsAt: null }, at)).toBe(false); expect(isLive({ startsAt: null, endsAt: "2027-01-10T00:00:00Z" }, at)).toBe(false); });
  it("accepts banner links to this site and https only", () => { const f: Field[] = [{ name: "linkUrl", label: "Link", type: "link" }]; const go = (v: string) => { const d = new FormData(); d.set("linkUrl", v); return parseForm(f, d).errors.linkUrl; }; expect(go("/scholarships")).toBeUndefined(); expect(go("https://example.org")).toBeUndefined(); for (const bad of ["javascript:alert(1)", "//evil.example", "/\\evil.example"]) expect(go(bad)).toBeTruthy(); });
});

describe("content facts", () => {
  it("has twenty steps in five phases", () => { expect(totalSteps).toBe(20); expect(phases).toHaveLength(5); });
  it("measures real distances", () => expect(distanceFromHome(places["united-kingdom"])).toBeGreaterThan(7900));
  it("formats fees", () => { expect(formatFees({ tuitionMin: null, tuitionMax: null, currency: "GBP" })).toBeNull(); expect(formatFees({ tuitionMin: 20000, tuitionMax: 30000, currency: "GBP" })).toBe("GBP 20,000 to 30,000 a year"); expect(formatFees({ tuitionMin: 0, tuitionMax: null, currency: "EUR" })).toBe("No extra tuition fee"); expect(formatFees({ tuitionMin: null, tuitionMax: 3943, currency: "EUR" })).toBe("Up to EUR 3,943 a year"); });
});
