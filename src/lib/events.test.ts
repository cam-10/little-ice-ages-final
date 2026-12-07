import { describe, expect, it } from "vitest";
import type { VolcanicEvent } from "../types/event";
import { adjacentEvent, eventTime, isoDateToDecimalYear, nearestEvent, sortEventsChronologically } from "./events";

const ev = (id: string, year: number, startDate?: string): VolcanicEvent => ({
  id,
  name: id,
  year,
  startDate,
  location: { name: "x", latitude: 0, longitude: 0 },
  summary: "",
  summaryStatus: "draft",
  sections: [],
  mapLayers: [],
  overview: { description: "", sourceIds: [], status: "draft" },
  regionalImpacts: [],
  sourceIds: [],
});

const krakatoa = ev("krakatoa", 1883, "1883-08-26");
const laki = ev("laki", 1783, "1783-06-08");
const tambora = ev("tambora", 1815, "1815-04-05");

describe("isoDateToDecimalYear", () => {
  it("reads years, months and days", () => {
    expect(isoDateToDecimalYear("1815")).toBe(1815);
    expect(isoDateToDecimalYear("1815-01")).toBeCloseTo(1815 + 0.5 / 12);
    expect(isoDateToDecimalYear("1815-12-31")).toBeCloseTo(1815 + 364.5 / 365);
  });
  it("rejects invalid dates", () => {
    expect(isoDateToDecimalYear("1815-13")).toBeNull();
    expect(isoDateToDecimalYear("1815-02-30")).toBeNull();
    expect(isoDateToDecimalYear("April 1815")).toBeNull();
  });
});

describe("event ordering", () => {
  it("sorts chronologically regardless of input order", () => {
    expect(sortEventsChronologically([krakatoa, laki, tambora]).map((e) => e.id)).toEqual(["laki", "tambora", "krakatoa"]);
  });
  it("uses the start date for position, or mid-year without one", () => {
    expect(eventTime(tambora)).toBeCloseTo(1815.26, 2);
    expect(eventTime(ev("x", 1900))).toBe(1900.5);
  });
  it("ignores a start date in a different year from `year`", () => {
    expect(eventTime(ev("x", 1900, "1899-12-01"))).toBe(1900.5);
  });
  it("finds previous/next events", () => {
    const all = [krakatoa, laki, tambora];
    expect(adjacentEvent("tambora", all, 1)?.id).toBe("krakatoa");
    expect(adjacentEvent("tambora", all, -1)?.id).toBe("laki");
    expect(adjacentEvent("krakatoa", all, 1)).toBeNull();
    expect(adjacentEvent("laki", all, -1)).toBeNull();
  });
});

describe("year-to-event snapping", () => {
  const all = [krakatoa, laki, tambora];
  it("selects the event closest to the clicked time on the numeric axis", () => {
    expect(nearestEvent(1790, all)?.id).toBe("laki");
    expect(nearestEvent(1830, all)?.id).toBe("tambora");
    expect(nearestEvent(1860, all)?.id).toBe("krakatoa");
    expect(nearestEvent(1700, all)?.id).toBe("laki");
    expect(nearestEvent(2000, all)?.id).toBe("krakatoa");
  });
  it("uses real chronological distance, not list position", () => {
    // 1849 is nearer Krakatoa (1883.65) than Tambora (1815.26)? 33.65 vs 33.74 → Krakatoa.
    expect(nearestEvent(1849.5, all)?.id).toBe("krakatoa");
    expect(nearestEvent(1849.4, all)?.id).toBe("tambora");
  });
  it("breaks exact ties in favour of the earlier event", () => {
    const a = ev("a", 1800);
    const b = ev("b", 1810);
    expect(nearestEvent(1805.5, [b, a])?.id).toBe("a");
  });
  it("returns null with no events", () => {
    expect(nearestEvent(1800, [])).toBeNull();
  });
});
