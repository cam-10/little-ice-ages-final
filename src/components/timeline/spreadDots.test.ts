import { describe, expect, it } from "vitest";
import { spreadDots } from "./EventTimeline";

describe("spreadDots", () => {
  it("leaves well-separated markers where they are", () => {
    expect(spreadDots([10, 100, 300], 26)).toEqual([10, 100, 300]);
  });

  it("fans out markers that would overlap, around their shared position", () => {
    const [a, b] = spreadDots([500, 501.3], 26);
    expect(b - a).toBeCloseTo(26);
    expect((a + b) / 2).toBeCloseTo(500.65);
  });

  it("keeps a fanned group clear of a nearby marker", () => {
    const out = spreadDots([480, 500, 501], 26);
    for (let i = 1; i < out.length; i++) expect(out[i] - out[i - 1]).toBeGreaterThanOrEqual(26 - 1e-9);
  });
});
