// Pure helpers for map-layer configuration. No ArcGIS imports here, so these
// run in tests and in the content validator.
import type { EventMapLayer, GeoBounds, MapLayerSource, MapLayerSourceType } from "../../types/mapLayer";

export const SUPPORTED_SOURCE_TYPES: MapLayerSourceType[] = [
  "geojson",
  "feature-service",
  "map-image-service",
  "tile-service",
  "vector-tile-service",
  "imagery-service",
  "imagery-tile-service",
  "portal-item",
  "image-overlay",
  "webmap",
  "static-image",
];

export const SUPPORTED_IMAGE_PROJECTIONS = ["EPSG:4326", "EPSG:3857"] as const;

/**
 * How the explorer presents a layer:
 *  - "overlay": drawn on the main map
 *  - "viewer":  opened in a separate viewer (Web Maps, non-georeferenced images)
 */
export function layerPresentation(source: MapLayerSource): "overlay" | "viewer" {
  return source.type === "webmap" || source.type === "static-image" ? "viewer" : "overlay";
}

/** TRUE for raster-like layers where an opacity slider is most useful. */
export function isRasterLike(source: MapLayerSource): boolean {
  return [
    "image-overlay",
    "map-image-service",
    "tile-service",
    "imagery-service",
    "imagery-tile-service",
    "vector-tile-service",
    "portal-item",
  ].includes(source.type);
}

export function checkBounds(b: GeoBounds | undefined): string | null {
  if (!b) return "Geographic bounds are missing. Add bounds: { west, south, east, north } in decimal degrees.";
  const vals = [b.west, b.south, b.east, b.north];
  if (vals.some((v) => typeof v !== "number" || !Number.isFinite(v))) return "Bounds must all be numbers.";
  if (b.south < -90 || b.north > 90) return "South/North must be between −90 and 90.";
  if (b.west < -180 || b.east > 180) return "West/East must be between −180 and 180.";
  if (b.south >= b.north) return "South must be less than North.";
  if (b.west >= b.east)
    return "West must be less than East. Overlays crossing the 180° antimeridian are not supported — split the image in two.";
  return null;
}

/**
 * Returns a human-readable problem with a layer's configuration, or null if
 * it looks loadable. Used both by the validator and before loading a layer, so
 * a bad entry shows a clear warning instead of a misplaced map.
 */
export function checkLayerConfig(layer: EventMapLayer): string | null {
  const s = layer.source as MapLayerSource | undefined;
  if (!s || typeof s !== "object") return "Layer has no `source`.";
  if (!SUPPORTED_SOURCE_TYPES.includes(s.type)) {
    return `Unsupported source type "${(s as { type: string }).type}". Use one of: ${SUPPORTED_SOURCE_TYPES.join(", ")}.`;
  }
  switch (s.type) {
    case "portal-item":
    case "webmap":
      if (!s.itemId || !/^[0-9a-f]{32}$/i.test(s.itemId))
        return "itemId should be the 32-character ArcGIS item ID (from …/item.html?id=<itemId>).";
      return null;
    case "image-overlay": {
      if (!s.url) return "Image overlay needs a `url`.";
      const boundsProblem = checkBounds(s.bounds);
      if (boundsProblem) return boundsProblem;
      if (!s.projection) return 'State the image projection: projection: "EPSG:4326" or "EPSG:3857".';
      if (!(SUPPORTED_IMAGE_PROJECTIONS as readonly string[]).includes(s.projection))
        return `Projection "${s.projection}" is not supported for direct overlays. Re-export the map in EPSG:4326 or EPSG:3857, or use type "static-image".`;
      if (s.projection === "EPSG:3857" && (s.bounds!.south < -85.06 || s.bounds!.north > 85.06))
        return "A Web Mercator (EPSG:3857) export cannot reach beyond ±85° latitude. Crop to ±85°, or export in EPSG:4326.";
      return null;
    }
    case "static-image":
      if (!s.url) return "Static image needs a `url`.";
      if (!s.alt) return "Static image needs `alt` text.";
      return null;
    case "feature-service":
      if (!s.url) return "Feature service needs a `url`.";
      if (!/\/FeatureServer\/\d+\/?$/i.test(s.url) && !/\/MapServer\/\d+\/?$/i.test(s.url))
        return "A feature-service URL should end with /FeatureServer/<layer number>, e.g. …/FeatureServer/0.";
      return null;
    default:
      if (!("url" in s) || !s.url) return `Layer of type "${s.type}" needs a \`url\`.`;
      return null;
  }
}

/**
 * Best guess at the right `source.type` for a link a student sends.
 * Used in docs and the validator's hints.
 */
export function guessSourceType(link: string): MapLayerSourceType | "unknown" {
  const url = link.trim();
  if (/arcgis\.com\/.*(webmap|viewer\.html|mapviewer)/i.test(url)) return "webmap";
  if (/item\.html\?id=[0-9a-f]{32}/i.test(url)) return "portal-item";
  if (/\/FeatureServer\/\d+\/?$/i.test(url)) return "feature-service";
  if (/\/FeatureServer\/?$/i.test(url)) return "feature-service";
  if (/\/VectorTileServer\/?/i.test(url)) return "vector-tile-service";
  if (/\/ImageServer\/?$/i.test(url)) return "imagery-service";
  if (/\/MapServer\/?$/i.test(url)) return "map-image-service";
  if (/\.geo?json(\?.*)?$/i.test(url)) return "geojson";
  if (/\.(png|jpe?g|webp)(\?.*)?$/i.test(url)) return "image-overlay";
  return "unknown";
}
