import { describe, expect, it } from "vitest";
import type { VolcanicEvent } from "../../types/event";
import type { Reference } from "../../types/reference";
import { validateContent } from "./validateContent";

const baseEvent = (over: Partial<VolcanicEvent> = {}): VolcanicEvent => ({
  id: "test-1800",
  name: "Test",
  year: 1800,
  location: { name: "x", latitude: 10, longitude: 10 },
  summary: "s",
  summaryStatus: "draft",
  sections: [],
  mapLayers: [],
  overview: { description: "d", sourceIds: [], status: "draft" },
  regionalImpacts: [],
  sourceIds: [],
  ...over,
});
const impact = { id: "h1", latitude: 10, longitude: 10, locationName: "x", summary: "s", sourceIds: [] as string[], status: "draft" as const };
const ref: Reference = { id: "r1", authors: ["A"], title: "T", type: "article", status: "verified" };

const run = (events: VolcanicEvent[], references: Reference[] = [ref]) => validateContent({ events, references, datasets: [], globalLayers: [] });

describe("validateContent", () => {
  it("passes valid content without issues", () => {
    const r = run([baseEvent({ sourceIds: ["r1"] })]);
    expect(r.issues).toEqual([]);
    expect(r.events).toHaveLength(1);
  });

  it("drops events with missing IDs, bad years or bad coordinates without crashing", () => {
    const r = run([
      baseEvent({ id: "" }),
      baseEvent({ id: "bad-year", year: 1815.5 }),
      baseEvent({ id: "bad-lat", location: { name: "x", latitude: 120, longitude: 0 } }),
      baseEvent({ id: "ok" }),
    ]);
    expect(r.events.map((e) => e.id)).toEqual(["ok"]);
    expect(r.issues.filter((i) => i.level === "error")).toHaveLength(3);
  });

  it("detects duplicate event IDs", () => {
    const r = run([baseEvent(), baseEvent()]);
    expect(r.events).toHaveLength(1);
    expect(r.issues[0].message).toMatch(/Duplicate event id/);
  });

  it("detects duplicate layer IDs and unsupported source types", () => {
    const l = { id: "dup", category: "volcanic" as const, title: "x", classification: "illustrative" as const, sourceIds: [], source: { type: "geojson" as const, url: "content/x.geojson" } };
    const r = run([baseEvent({ mapLayers: [l, { ...l, source: { type: "shapefile", url: "x" } as never }] })]);
    const msgs = r.issues.map((i) => i.message).join("\n");
    expect(msgs).toMatch(/Duplicate map layer id "dup"/);
    expect(msgs).toMatch(/Unsupported source type "shapefile"/);
  });

  it("removes regional-impact dots with invalid coordinates or duplicate IDs and flags mismatched event IDs", () => {
    const r = run([
      baseEvent({
        regionalImpacts: [impact, { ...impact, id: "h2", longitude: 200 }, { ...impact, id: "h3", eventId: "other" }, { ...impact }],
      }),
    ]);
    expect(r.events[0].regionalImpacts.map((x) => x.id)).toEqual(["h1", "h3"]);
    const msgs = r.issues.map((i) => i.message).join("\n");
    expect(msgs).toMatch(/Invalid latitude\/longitude/);
    expect(msgs).toMatch(/does not match/);
    expect(msgs).toMatch(/Duplicate regional impact id "h1"/);
  });

  it("checks citations inside regional blurbs and overviews", () => {
    const r = run([
      baseEvent({
        overview: { description: "Big picture [@nope-overview].", sourceIds: [], status: "draft" },
        regionalImpacts: [{ ...impact, summary: "Local effect [@nope-impact].", sourceIds: ["r1"] }],
      }),
    ]);
    const msgs = r.issues.map((i) => i.message).join("\n");
    expect(msgs).toMatch(/unknown reference "nope-overview"/);
    expect(msgs).toMatch(/unknown reference "nope-impact"/);
  });

  it("warns when an event has no overview, but accepts a dot whose blurb is still empty", () => {
    const r = run([baseEvent({ overview: { description: "", sourceIds: [], status: "draft" }, regionalImpacts: [{ ...impact, summary: "" }] })]);
    const msgs = r.issues.map((i) => i.message).join("\n");
    expect(msgs).toMatch(/no overview description/);
    expect(r.issues.filter((i) => i.where.includes("regionalImpacts"))).toEqual([]);
    expect(r.events[0].regionalImpacts).toHaveLength(1);
  });

  it("reports broken references, including inline [@id] citations", () => {
    const r = run([
      baseEvent({
        sourceIds: ["missing-ref"],
        sections: [{ id: "s", kind: "overview", title: "t", body: "Text [@also-missing].", status: "draft" }],
      }),
    ]);
    const msgs = r.issues.map((i) => i.message).join("\n");
    expect(msgs).toMatch(/unknown reference "missing-ref"/);
    expect(msgs).toMatch(/unknown reference "also-missing"/);
  });

  it("flags references linked to unknown events", () => {
    const r = run([baseEvent()], [{ ...ref, eventIds: ["nope"] }]);
    expect(r.issues[0].message).toMatch(/unknown event "nope"/);
  });
});
