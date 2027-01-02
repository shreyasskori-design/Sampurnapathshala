import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/auth";
import { deviceSchema, leadAlert } from "@/lib/push";

const keys = { p256dh: "B".repeat(87), auth: "a".repeat(22), label: "Android" };
const accepts = (endpoint: string) => deviceSchema.safeParse({ endpoint, ...keys }).success;

describe("staff alerts", () => {
  it("writes only to the alert services of phones and browsers", () => {
    for (const ok of ["https://fcm.googleapis.com/fcm/send/x", "https://web.push.apple.com/x", "https://updates.push.services.mozilla.com/wpush/v2/x", "https://wns2-sg2p.notify.windows.com/w/?token=x"]) expect(accepts(ok), ok).toBe(true);
    for (const bad of ["http://fcm.googleapis.com/x", "https://127.0.0.1/x", "https://fcm.googleapis.com.evil.example/x", "https://evil.example/fcm.googleapis.com", "https://fcm.googleapis.com:8443/x", "https://a@fcm.googleapis.com/x", "https://evilpush.apple.com/x", "nonsense"]) expect(accepts(bad), bad).toBe(false);
  });
  it("shows a first name and a country, and nothing else about the student", () => {
    const a = leadAlert({ id: 7, name: "  Asha Rao ", kind: "consultation", destination: "Germany", complete: true });
    expect(a).toMatchObject({ title: "New enquiry", path: "/admin/enquiries/7" });
    expect(a.body).toMatch(/^Asha, Germany, /);
    expect(a.body).not.toContain("Rao");
  });
  it("returns only to dashboard pages after signing in", () => {
    for (const ok of ["/admin", "/admin/enquiries/12", "/admin/enquiries?due=1"]) expect(safeNext(ok)).toBe(ok);
    for (const bad of ["", "//evil.example", "https://evil.example", "/admin//evil.example/..\\x", "/adminx", "/admin/login?next=/admin", "/admin/export/enquiries", "/blog"]) expect(safeNext(bad)).toBe("/admin");
  });
});
