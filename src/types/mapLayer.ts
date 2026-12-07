import type { DataClassification } from "./common";

/**
 * Map-layer categories. Both are always shown:
 *  - "volcanic": volcano markers plus event maps such as ash fall
 *  - "social":   regional-impact dots plus any place-based maps
 */
export type LayerCategory = "volcanic" | "social";

/** Geographic bounds in decimal degrees (WGS84). West/East in −180…180, South/North in −90…90. */
export interface GeoBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

/**
 * The projection of an exported image's pixel grid.
 *  - "EPSG:4326": "Geographic / WGS 1984" export (equal degree spacing). The site
 *    re-projects it to Web Mercator in the browser so it lines up.
 *  - "EPSG:3857": "Web Mercator (auxiliary sphere)" export. Displayed as-is.
 */
export type ImageProjection = "EPSG:4326" | "EPSG:3857";

/** Styling for vector data loaded from GeoJSON or a feature service. */
export interface VectorStyle {
  kind: "fill" | "line" | "arrow-line" | "point";
  /** CSS colour, e.g. "#e2a840". */
  color: string;
  /** Fill transparency 0–1 for polygons (default 0.35). */
  fillOpacity?: number;
  outlineColor?: string;
  /** Line width or outline width in points (default 1.5). */
  width?: number;
  /** Point size in points (default 8). */
  size?: number;
  /** Dashed line style. */
  dashed?: boolean;
}

/**
 * Where a map layer comes from. The `type` decides how the map loads it
 * (see src/lib/arcgis/layerFactory.ts and docs/ADDING_ARCGIS_MAPS.md).
 */
export type MapLayerSource =
  /** GeoJSON file in /public or at a CORS-enabled URL. */
  | { type: "geojson"; url: string; style?: VectorStyle }
  /** ArcGIS FeatureServer *layer* URL ending in /FeatureServer/<n>. */
  | { type: "feature-service"; url: string; definitionExpression?: string; style?: VectorStyle }
  /** ArcGIS MapServer URL rendered dynamically (ends in /MapServer). */
  | { type: "map-image-service"; url: string }
  /** Cached (tiled) ArcGIS MapServer URL. */
  | { type: "tile-service"; url: string }
  /** ArcGIS VectorTileServer URL or style JSON URL. */
  | { type: "vector-tile-service"; url: string }
  /** ArcGIS ImageServer URL (dynamic imagery). */
  | { type: "imagery-service"; url: string }
  /** Tiled ArcGIS ImageServer URL or cloud-optimised raster service. */
  | { type: "imagery-tile-service"; url: string }
  /** ArcGIS Online item ID of a single *layer* item (not a Web Map). */
  | { type: "portal-item"; itemId: string; portalUrl?: string }
  /** Exported, georeferenced PNG / JPG / WebP image overlay. */
  | { type: "image-overlay"; url: string; bounds?: GeoBounds; projection?: ImageProjection | string }
  /** ArcGIS Online Web Map item — opened in a separate viewer, not overlaid. */
  | { type: "webmap"; itemId: string; portalUrl?: string }
  /** Map image without georeferencing — shown in the image viewer, not overlaid. */
  | { type: "static-image"; url: string; alt: string; caption?: string };

export type MapLayerSourceType = MapLayerSource["type"];

export interface LegendItem {
  label: string;
  color: string;
  symbol: "fill" | "line" | "arrow" | "point";
}

export interface LegendSpec {
  /** Discrete legend entries. */
  items?: LegendItem[];
  /** Continuous colour ramp, e.g. for heat maps. */
  gradient?: { colors: string[]; minLabel: string; maxLabel: string };
  /** Short explanatory text, e.g. "Shapes are illustrative only". */
  note?: string;
}

/**
 * The scientific variable a layer shows. Keep these distinct — e.g. aerosol
 * optical depth is NOT a sulfur concentration.
 */
export type VariableKind =
  | "volcano-location"
  | "ash-fall"
  | "so2-column" // sulfur dioxide gas (e.g. Dobson units)
  | "sulfate-aerosol" // sulfate aerosol mass / loading
  | "aerosol-optical-depth" // AOD / SAOD — dimensionless optical property
  | "sulfate-deposition" // e.g. ice-core sulfate flux
  | "wind"
  | "jet-stream"
  | "ocean-current"
  | "sea-surface-temperature"
  | "temperature-anomaly"
  | "social-impact"
  | "reference"
  | "other";

export interface ScientificVariable {
  kind: VariableKind;
  /** Human-readable name, e.g. "Stratospheric aerosol optical depth (550 nm)". */
  label: string;
  /** e.g. "dimensionless", "DU", "kg/km²", "m/s". */
  units?: string;
}

/** Runtime loading state of a layer, reported by the map to the layer panel. */
export interface LayerStatus {
  state: "loading" | "ready" | "error" | "config-error" | "viewer";
  message?: string;
}

export interface EventMapLayer {
  /** Unique ID across the whole site, e.g. "tambora-aerosol-saod". */
  id: string;
  category: LayerCategory;
  title: string;
  description?: string;
  source: MapLayerSource;
  /** 0–1. Default 0.8. */
  opacity?: number;
  /** Shown when its category is switched on? Default true. */
  visibleByDefault?: boolean;
  legend?: LegendSpec;
  variable?: ScientificVariable;
  /** Free text, e.g. "Summer 1816" or "1815–1817 annual mean". */
  temporalCoverage?: string;
  classification: DataClassification;
  sourceIds: string[];
  /** Name(s) of the student(s) who made the map. */
  preparedBy?: string[];
}
