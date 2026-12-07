import { describe, expect, it } from "vitest";
import { initials } from "./initials";

describe("initials", () => {
  it("keeps numbered placeholder names distinct", () => {
    expect(initials("Student 1")).toBe("S1");
    expect(initials("Student 10")).toBe("S10");
    expect(initials("Student 11")).toBe("S11");
  });

  it("uses up to two letters for real names", () => {
    expect(initials("Ada Lovelace")).toBe("AL");
    expect(initials("ana maría lópez")).toBe("AM");
    expect(initials("Cher")).toBe("C");
  });
});
