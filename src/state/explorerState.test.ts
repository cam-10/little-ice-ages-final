import { describe, expect, it } from "vitest";
import { events } from "../content";
import type { EventMapLayer } from "../types/mapLayer";
import { createInitialState, explorerReducer, isLayerVisible, layerOpacity } from "./explorerState";

const reduce = explorerReducer(events);
const init = (eventId: string | null = "tambora-1815") => createInitialState({ eventId, chartDomain: [1200, 1850] });

describe("explorer reducer", () => {
  it("can start with no eruption selected", () => {
    expect(init(null).selectedEventId).toBeNull();
  });

  it("selects only configured events", () => {
    const s = reduce(init(null), { type: "selectEvent", eventId: "samalas-1257" });
    expect(s.selectedEventId).toBe("samalas-1257");
    expect(reduce(s, { type: "selectEvent", eventId: "krakatoa-1883" })).toBe(s); // archived, not active
  });

  it("clears the selection back to all volcanoes and closes any open blurb", () => {
    let s = reduce(init(), { type: "openRegion", regionId: "tambora-ireland" });
    s = reduce(s, { type: "clearSelection" });
    expect(s.selectedEventId).toBeNull();
    expect(s.selectedRegionId).toBeNull();
    expect(reduce(s, { type: "clearSelection" })).toBe(s);
  });

  it("opens only regional impacts that belong to the selected event, and none without a selection", () => {
    let s = reduce(init(), { type: "openRegion", regionId: "tambora-ireland" });
    expect(s.selectedRegionId).toBe("tambora-ireland");
    s = reduce(s, { type: "openRegion", regionId: "laki-southern-iceland" });
    expect(s.selectedRegionId).toBe("tambora-ireland");
    s = reduce(s, { type: "openRegion", regionId: "tambora-asia" });
    expect(s.selectedRegionId).toBe("tambora-asia");
    expect(reduce(s, { type: "closeRegion" }).selectedRegionId).toBeNull();
    expect(reduce(init(null), { type: "openRegion", regionId: "tambora-ireland" }).selectedRegionId).toBeNull();
  });

  it("closes the open regional blurb whenever the eruption changes", () => {
    let s = reduce(init(), { type: "openRegion", regionId: "tambora-ireland" });
    s = reduce(s, { type: "selectEvent", eventId: "laki-1783" });
    expect(s.selectedRegionId).toBeNull();
  });

  it("keeps layer preferences when switching events", () => {
    let s = reduce(init(), { type: "setLayerOpacity", layerId: "example-layer", opacity: 0.3 });
    s = reduce(s, { type: "selectEvent", eventId: "laki-1783" });
    s = reduce(s, { type: "selectEvent", eventId: "tambora-1815" });
    expect(s.layerOpacity["example-layer"]).toBe(0.3);
  });

  it("clamps opacity and falls back to layer defaults", () => {
    const layer: EventMapLayer = {
      id: "example-layer",
      category: "volcanic",
      title: "Example layer",
      source: { type: "geojson", url: "example.geojson" },
      opacity: 0.9,
      classification: "illustrative",
      sourceIds: [],
    };
    let s = init();
    expect(isLayerVisible(s, layer)).toBe(true);
    expect(layerOpacity(s, layer)).toBe(0.9);
    s = reduce(s, { type: "setLayerOpacity", layerId: layer.id, opacity: 3 });
    expect(layerOpacity(s, layer)).toBe(1);
  });
});
