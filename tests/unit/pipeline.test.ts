import { describe, expect, it } from "vitest";
import { intakes } from "@/components/forms/options";
import { enquiryEmails, nurtureEmails, whatsAppMessages } from "@/content/follow-up";
import { expectedBy, summarise, type LeadRow } from "@/lib/performance";
import { channelOf, firstFollowUp, milestonesFor, nextFollowUp, startAdvice, startMonth, type Milestones } from "@/lib/pipeline";
import { enquiryStatuses, type EnquiryStatus } from "@/lib/site";

const none: Milestones = { attemptedAt: null, contactedAt: null, qualifiedAt: null, counselledAt: null, appliedAt: null, submittedAt: null, offerAt: null, enrolledAt: null };
const day = (d: string) => new Date(`${d}T06:00:00Z`);

describe("pipeline", () => {
  it("sets every milestone up to the stage and keeps earlier dates", () => { const r = milestonesFor({ ...none, contactedAt: day("2027-01-01") }, "counselling_completed", day("2027-01-09")); expect(r.contactedAt).toEqual(day("2027-01-01")); expect(r.counselledAt).toEqual(day("2027-01-09")); expect(r.appliedAt).toBeNull(); });
  it("clears later milestones when a lead moves back", () => expect(milestonesFor({ ...none, contactedAt: day("2027-01-01"), enrolledAt: day("2027-01-02") }, "contacted").enrolledAt).toBeNull());
  it("keeps milestones when a lead is lost", () => expect(milestonesFor({ ...none, qualifiedAt: day("2027-01-01") }, "closed")).toEqual({}));
  it("gives every open lead a next date", () => { for (const s of Object.keys(enquiryStatuses) as EnquiryStatus[]) expect(nextFollowUp(s, null, true, "2027-01-30") !== null).toBe(!["enrolled", "closed"].includes(s)); expect(nextFollowUp("contacted", null, true, "2027-01-30")).toBe("2027-02-01"); });
  it("respects a chosen date, but not one that has passed when the stage changes", () => { expect(nextFollowUp("contacted", "2027-03-01", true, "2027-01-30")).toBe("2027-03-01"); expect(nextFollowUp("contacted", "2027-01-30", true, "2027-01-30")).toBe("2027-02-01"); expect(nextFollowUp("contacted", "2027-01-30", false, "2027-01-30")).toBe("2027-01-30"); });
  it("is due the same day until the office closes at 6 pm in India", () => { expect(firstFollowUp(new Date("2027-01-05T12:29:00Z"))).toBe("2027-01-05"); expect(firstFollowUp(new Date("2027-01-05T12:30:00Z"))).toBe("2027-01-06"); expect(firstFollowUp(new Date("2027-01-05T19:00:00Z"))).toBe("2027-01-06"); });
});

describe("start month", () => {
  const uk = { destination: "United Kingdom", intake: "May 2027", status: "new" as EnquiryStatus, attemptedAt: null, appliedAt: null };
  it("reads a month and year only", () => { expect(startMonth("May 2027")).toBe("2027-05"); expect(startMonth("Not decided")).toBeNull(); expect(startMonth("Someday 2027")).toBeNull(); expect(startMonth("")).toBeNull(); });
  it("asks for a same-day call until 20 February, then offers September", () => { expect(startAdvice(uk, "2027-02-20")).toBe("call_today"); expect(startAdvice(uk, "2027-02-21")).toBe("offer_september"); expect(startAdvice({ ...uk, intake: "May 2028" }, "2027-02-21")).toBe("call_today"); });
  it("stops once called, and leaves applications, closed leads and other starts alone", () => {
    expect(startAdvice({ ...uk, attemptedAt: day("2027-01-05") }, "2027-01-06")).toBeNull(); expect(startAdvice({ ...uk, attemptedAt: day("2027-01-05") }, "2027-03-01")).toBe("offer_september");
    for (const o of [{ appliedAt: day("2027-02-01") }, { status: "closed" as EnquiryStatus }, { intake: "September 2027" }, { destination: "Australia" }]) expect(startAdvice({ ...uk, ...o }, "2027-03-01")).toBeNull();
  });
  it("offers July and August, for Australia and the United States", () => { const list = intakes(new Date("2026-12-26T06:00:00Z")); expect(list.slice(0, 5)).toEqual(["January 2027", "May 2027", "July 2027", "August 2027", "September 2027"]); expect(list).toHaveLength(11); });
  it("counts each start month, soonest first, and departures separately from sign-ups", () => {
    const r = summarise([lead({ intake: "September 2027", destination: "Ireland", signedUpOn: "2027-02-01" }), lead({ intake: "Not decided" }), lead({ intake: "May 2027", destination: "United Kingdom", signedUpOn: "2027-01-10", travelledOn: "2027-04-28" })], [], [], 100, "2027-06-30", "2027-05-01");
    expect(r.byStart.map((s) => [s.start, s.leads, s.signups, s.travelled])).toEqual([["2027-05", 1, 1, 1], ["2027-09", 1, 1, 0], ["", 1, 0, 0]]); expect(r.travelled).toBe(1); expect(r.target.signups).toBe(2);
  });
});

describe("lead source", () => {
  it.each([
    [{}, "direct"], [{ source_site: "www.google.co.in" }, "google_search"], [{ source_site: "notgoogle.example.com" }, "other"], [{ source_site: "l.instagram.com" }, "instagram"], [{ source_site: "m.facebook.com" }, "facebook"],
    [{ utm_source: "google", utm_medium: "cpc" }, "google_ads"], [{ ad: "google", source_site: "www.google.com" }, "google_ads"], [{ utm_source: "google", utm_medium: "organic", utm_campaign: "gbp" }, "google_business"],
    [{ utm_source: "ig", utm_medium: "paid_social" }, "meta_ads"], [{ utm_source: "instagram", utm_medium: "social" }, "instagram"], [{ utm_source: "linkedin" }, "linkedin"], [{ utm_source: "poster" }, "other"],
  ])("%j is %s", (utm, channel) => expect(channelOf(utm as Record<string, string>)).toBe(channel));
});

const lead = (o: Partial<LeadRow> = {}): LeadRow => ({ ...none, createdAt: day("2027-01-04"), status: "new", channel: "meta_ads", signedUpOn: null, travelledOn: null, destination: "", intake: "", receivedInr: null, followUpOn: "2027-01-04", ...o });
describe("performance", () => {
  const plan = [{ month: "2027-01", leads: "10", qualified: "5", counselled: "3", applied: "1", signups: "2" }, { month: "2027-02", leads: "20", qualified: "9", counselled: "5", applied: "2", signups: "4" }];
  it("expects a share of the current month's plan", () => { expect(expectedBy("2027-01-31", 100, "2027-06-30", plan)).toBe(2); expect(expectedBy("2027-02-14", 100, "2027-06-30", plan)).toBe(4); });
  it("uses a straight line without a plan", () => { expect(expectedBy("2026-12-25", 100, "2027-06-30", [])).toBe(0); expect(expectedBy("2027-06-30", 100, "2027-06-30", [])).toBe(100); });
  it("counts, divides cost and never divides by zero", () => {
    const r = summarise([lead(), lead({ attemptedAt: new Date("2027-01-04T09:00:00Z"), contactedAt: day("2027-01-05"), qualifiedAt: day("2027-01-05"), status: "qualified", signedUpOn: "2027-02-01", receivedInr: 5000 })], [{ month: "2027-01", metric: "spend:meta_ads", value: 2000 }, { month: "2027-01", metric: "visitors", value: 9 }], plan, 100, "2027-06-30", "2027-02-10");
    expect(r.target.signups).toBe(1); expect(r.money).toMatchObject({ spend: 2000, perLead: 1000, perSignup: 2000, returned: 2.5 });
    expect(r.months.map((m) => m.month)).toEqual(["2026-12", "2027-01", "2027-02", "2027-03", "2027-04", "2027-05", "2027-06"]);
    expect(r.months[1]).toMatchObject({ leads: 2, qualified: 1, signups: 0, spend: 2000 }); expect(r.months[2].signups).toBe(1);
    expect(r.care).toMatchObject({ waiting: 1, late: 2, medianHours: 3, withinDay: 0.5 });
    const empty = summarise([], [], [], 100, "2027-06-30", "2026-12-26"); expect(empty.money.perLead).toBeNull(); expect(empty.target.state).toBe("on_track");
  });
});

describe("messages to students", () => {
  const l = { name: "Asha Rao", reference: "SP-TEST", destination: "Germany", course: "", intake: "Not decided" };
  const all = [...enquiryEmails(l, "/destinations/germany"), ...nurtureEmails(l)].flatMap((m) => [m.subject, m.heading, ...m.paragraphs]).concat((Object.keys(enquiryStatuses) as EnquiryStatus[]).flatMap((s) => whatsAppMessages(l, s, true).map((m) => m.text)));
  it("promises nothing", () => { for (const x of all) expect(x).not.toMatch(/guarantee|100%|assured|sure shot/i); });
  it("names countries as people say them", () => expect(whatsAppMessages({ ...l, destination: "United Kingdom" }, "new")[0].text).toContain("studying in the United Kingdom"));
  it("leaves out a destination or intake that is not decided", () => { expect(JSON.stringify(enquiryEmails({ ...l, destination: "Not decided" }, ""))).not.toContain("Not decided"); expect(JSON.stringify(nurtureEmails(l))).not.toContain("Not decided"); });
});
