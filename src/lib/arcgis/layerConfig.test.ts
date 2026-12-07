import { describe, expect, it } from "vitest";
import type { EventMapLayer, MapLayerSource } from "../../types/mapLayer";
import { checkBounds, checkLayerConfig, guessSourceType, isRasterLike, layerPresentation } from "./layerConfig";

const layer = (source: MapLayerSource): EventMapLayer => ({
  id: "l",
  category: "volcanic",
  title: "L",
  source,
  classification: "illustrative",
  sourceIds: [],
});

describe("checkLayerConfig", () => {
  it("accepts valid configurations of each kind", () => {
    expect(checkLayerConfig(layer({ type: "geojson", url: "content/x.geojson" }))).toBeNull();
    expect(checkLayerConfig(layer({ type: "feature-service", url: "https://a/arcgis/rest/services/X/FeatureServer/0" }))).toBeNull();
    expect(checkLayerConfig(layer({ type: "map-image-service", url: "https://a/arcgis/rest/services/X/MapServer" }))).toBeNull();
    expect(checkLayerConfig(layer({ type: "webmap", itemId: "0123456789abcdef0123456789abcdef" }))).toBeNull();
    expect(
      checkLayerConfig(layer({ type: "image-overlay", url: "content/x.png", bounds: { west: 0, south: -10, east: 20, north: 10 }, projection: "EPSG:4326" })),
    ).toBeNull();
  });

  it("refuses image overlays without bounds or projection instead of guessing", () => {
    expect(checkLayerConfig(layer({ type: "image-overlay", url: "content/x.png" }))).toMatch(/bounds are missing/);
    expect(checkLayerConfig(layer({ type: "image-overlay", url: "content/x.png", bounds: { west: 0, south: 0, east: 1, north: 1 } }))).toMatch(
      /projection/,
    );
    expect(
      checkLayerConfig(layer({ type: "image-overlay", url: "x.png", bounds: { west: 0, south: 0, east: 1, north: 1 }, projection: "EPSG:32633" })),
    ).toMatch(/not supported/);
  });

  it("rejects unsupported source types and malformed IDs/URLs", () => {
    expect(checkLayerConfig(layer({ type: "kml", url: "x" } as unknown as MapLayerSource))).toMatch(/Unsupported source type/);
    expect(checkLayerConfig(layer({ type: "portal-item", itemId: "https://arcgis.com/home/item.html?id=abc" }))).toMatch(/32-character/);
    expect(checkLayerConfig(layer({ type: "feature-service", url: "https://a/FeatureServer" }))).toMatch(/FeatureServer\/<layer number>/);
  });

  it("validates bounds", () => {
    expect(checkBounds({ west: 10, south: 0, east: 5, north: 10 })).toMatch(/West must be less than East/);
    expect(checkBounds({ west: 0, south: 10, east: 5, north: 0 })).toMatch(/South must be less than North/);
    // Equal Earth shows the poles, so EPSG:4326 exports may reach ±90°; Web Mercator exports may not.
    expect(checkBounds({ west: 0, south: -90, east: 5, north: 0 })).toBeNull();
    expect(
      checkLayerConfig(layer({ type: "image-overlay", url: "x.png", bounds: { west: 0, south: -89, east: 5, north: 0 }, projection: "EPSG:3857" })),
    ).toMatch(/85/);
    expect(
      checkLayerConfig(layer({ type: "image-overlay", url: "x.png", bounds: { west: 0, south: -89, east: 5, north: 0 }, projection: "EPSG:4326" })),
    ).toBeNull();
  });
});

describe("layer handling", () => {
  it("routes web maps and non-georeferenced images to the separate viewer", () => {
    expect(layerPresentation({ type: "webmap", itemId: "x" })).toBe("viewer");
    expect(layerPresentation({ type: "static-image", url: "x", alt: "y" })).toBe("viewer");
    expect(layerPresentation({ type: "geojson", url: "x" })).toBe("overlay");
  });
  it("identifies raster layers for opacity controls", () => {
    expect(isRasterLike({ type: "image-overlay", url: "x" })).toBe(true);
    expect(isRasterLike({ type: "geojson", url: "x" })).toBe(false);
  });
  it("guesses source types from links students send", () => {
    expect(guessSourceType("https://www.arcgis.com/apps/mapviewer/index.html?webmap=abc")).toBe("webmap");
    expect(guessSourceType("https://www.arcgis.com/home/item.html?id=0123456789abcdef0123456789abcdef")).toBe("portal-item");
    expect(guessSourceType("https://services.arcgis.com/x/arcgis/rest/services/Y/FeatureServer/0")).toBe("feature-service");
    expect(guessSourceType("https://x/arcgis/rest/services/Y/MapServer")).toBe("map-image-service");
    expect(guessSourceType("https://x/arcgis/rest/services/Y/ImageServer")).toBe("imagery-service");
    expect(guessSourceType("https://x/arcgis/rest/services/Y/VectorTileServer")).toBe("vector-tile-service");
    expect(guessSourceType("content/events/laki/maps/a.geojson")).toBe("geojson");
    expect(guessSourceType("content/events/laki/maps/a.png")).toBe("image-overlay");
  });
});
