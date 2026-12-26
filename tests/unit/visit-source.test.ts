import { describe, expect, it } from "vitest";
import { channelOf } from "@/lib/pipeline";
import { universityTitle } from "@/lib/seo";
import { contactChannel, visitSource } from "@/lib/visit-source";

describe("where a visit came from", () => {
  it("keeps campaign tags, the referring site and the landing page", () => {
    expect(visitSource("https://sampurnapathshala.com/destinations/germany?utm_source=instagram&utm_medium=bio&q=x", "https://www.google.com/search")).toEqual({
      utm_source: "instagram", utm_medium: "bio", source_site: "google.com", landing_page: "/destinations/germany",
    });
  });
  it("notes an ad click without keeping its identifier", () => {
    const found = visitSource("https://sampurnapathshala.com/?gclid=abc123", "");
    expect(found).toEqual({ ad: "google", landing_page: "/" });
  });
  it("ignores our own pages as a source", () => expect(visitSource("https://sampurnapathshala.com/contact", "https://www.sampurnapathshala.com/")).toEqual({ landing_page: "/contact" }));
});
describe("contact links", () => {
  it("tells a chat with us from a share", () => {
    expect(contactChannel("https://wa.me/918618334698?text=Hello")).toBe("whatsapp");
    expect(contactChannel("https://wa.me/?text=Read%20this")).toBeNull();
    expect(contactChannel("tel:+918618334698")).toBe("call");
    expect(contactChannel("mailto:info@sampurnapathshala.com")).toBe("email");
  });
});
it("fits long university names into a search title", () => {
  expect(universityTitle("Monash University")).toBe("Monash University: courses, fees and entry for Indian students");
  expect(universityTitle("Technical University of Munich").length).toBeLessThanOrEqual(62);
});
it("gives the lead pipeline what it needs to name the channel", () => {
  const from = (href: string, referrer = "") => channelOf(visitSource(`https://sampurnapathshala.com${href}`, referrer));
  expect(from("/", "https://www.google.com/")).toBe("google_search");
  expect(from("/?gclid=x", "https://www.google.com/")).toBe("google_ads");
  expect(from("/?utm_source=instagram&utm_medium=bio")).toBe("instagram");
  expect(from("/")).toBe("direct");
});
