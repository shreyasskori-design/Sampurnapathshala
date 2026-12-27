import { describe, expect, it } from "vitest";
import { intakes } from "@/components/forms/options";

describe("intakes offered in the forms", () => {
  it("leaves out an intake that is too close to apply for", () => {
    const list = intakes(new Date(2026, 11, 27));
    expect(list).not.toContain("January 2027");
    expect(list.slice(0, 5)).toEqual(["May 2027", "July 2027", "August 2027", "September 2027", "January 2028"]);
    expect(list.at(-1)).toBe("Not decided");
  });
  it("offers May until ten weeks before it starts", () => {
    expect(intakes(new Date(2027, 1, 20))[0]).toBe("May 2027");
    expect(intakes(new Date(2027, 1, 21))[0]).toBe("July 2027");
  });
  it("reaches the September after next", () => { expect(intakes(new Date(2026, 11, 27))).toContain("September 2028"); });
});
