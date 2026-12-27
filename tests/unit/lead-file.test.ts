import { describe, expect, it } from "vitest";
import { decode, parseCsv, readLeads } from "@/lib/admin/lead-file";

const meta = "created_time,campaign_name,ad_name,form_name,platform,when_would_you_like_to_start_studying_abroad?,which_course_or_subject_interests_you,whatsapp_number,email,full_name\n";
describe("lead file", () => {
  it("reads quotes, commas and line breaks inside a cell", () => expect(parseCsv('a,b\r\n"x, ""y""","1\n2"\r\n')).toEqual([["a", "b"], ['x, "y"', "1\n2"]]));
  it("reads a Meta export", () => {
    const { leads, problems } = readLeads(`\uFEFF${meta}2026-10-01T20:04:20-07:00,Test01,Poster A,Karnataka,fb,January 2027,Business,p:+919800000001,Asha@Example.test,Asha Rao\n`);
    expect(problems).toEqual([]);
    expect(leads[0]).toEqual({ line: 2, name: "Asha Rao", phone: "+919800000001", email: "asha@example.test", city: "", destination: "", course: "Business", intake: "January 2027", message: "Asked on 2 October 2026.\nForm: Karnataka.", utm: { utm_campaign: "Test01", utm_content: "Poster A" } });
  });
  it("keeps a name typed as a course out of the course, but in the message", () => {
    const { leads } = readLeads(`${meta},,,,fb,,asha,9800000001,,Asha Rao\n,,,,fb,,a@b.test,9800000002,,Ravi K\n,,,,fb,,❤️,9800000003,,Mina S\n`);
    expect(leads.map((l) => l.course)).toEqual(["", "", ""]); expect(leads[0].message).toBe("Course answer: asha"); expect(leads[0].email).toBe("");
  });
  it("names the rows it cannot use and keeps the rest", () => { const r = readLeads("Name,Phone\nAsha,123\n,9800000001\n\nRavi,98000 00002\n"); expect(r.problems).toEqual(["Row 2, Asha: the phone number is not valid.", "Row 3: no name."]); expect(r.leads.map((l) => [l.line, l.phone])).toEqual([[5, "+919800000002"]]); });
  it("reads tabs and UTF-16", () => { const text = "\uFEFFname\tphone\nAsha\t9800000001"; expect(readLeads(decode(new Uint8Array(Buffer.from(text, "utf16le")))).leads).toHaveLength(1); });
  it("refuses a file without the needed columns, and an empty one", () => { expect(readLeads("a,b\n1,2").problems[0]).toMatch(/first row/); expect(readLeads("name,phone\n").problems[0]).toMatch(/no leads/); });
});
