// Map projection helpers. The explorer map uses the EQUAL EARTH projection
// (EPSG:8857, "WGS 84 / Equal Earth Greenwich"), an equal-area world
// projection: areas are shown at their true relative size.
//
// Everything placed on the map is given in longitude/latitude (WGS84) and is
// projected here with the SDK's projection engine.
import * as projectOperator from "@arcgis/core/geometry/operators/projectOperator.js";
import SpatialReference from "@arcgis/core/geometry/SpatialReference.js";
import Point from "@arcgis/core/geometry/Point.js";
import Polyline from "@arcgis/core/geometry/Polyline.js";
import Polygon from "@arcgis/core/geometry/Polygon.js";
import Extent from "@arcgis/core/geometry/Extent.js";

/**
 * Typeface for the few labels ArcGIS draws itself (country names, shown when zoomed in).
 * ArcGIS can only draw text in fonts hosted on its own font server
 * (static.arcgis.com/fonts); Cambria Math is not there, so asking for it gave a
 * 404 and ArcGIS fell back to Arial Unicode MS anyway. Naming that fallback here
 * keeps the labels looking exactly as before without the failed request.
 * Volcano names are HTML over the map, in the site's own Cambria Math stack.
 */
export const MAP_FONT = "Arial Unicode MS";

/** EPSG:8857 — WGS 84 / Equal Earth Greenwich. */
export const EQUAL_EARTH_WKID = 8857;
export const VIEW_SR = new SpatialReference({ wkid: EQUAL_EARTH_WKID });
export const WGS84 = SpatialReference.WGS84;

let loading: Promise<void> | null = null;

/** Loads the projection engine once. Call (and await) before projecting. */
export function ensureProjection(): Promise<void> {
  if (!loading) loading = projectOperator.isLoaded() ? Promise.resolve() : projectOperator.load();
  return loading;
}

/** A WGS84 longitude/latitude point projected into the map's projection. */
export function toViewPoint(longitude: number, latitude: number): Point {
  return projectOperator.execute(new Point({ longitude, latitude, spatialReference: WGS84 }), VIEW_SR) as Point;
}

/**
 * The outline of the whole globe in WGS84 (densified so it curves correctly
 * once projected). Used for the ocean fill and to fit the world on screen.
 */
export function globeOutline(stepDegrees = 2): Polygon {
  const ring: number[][] = [];
  for (let lon = -180; lon <= 180; lon += stepDegrees) ring.push([lon, -90]);
  for (let lat = -90; lat <= 90; lat += stepDegrees) ring.push([180, lat]);
  for (let lon = 180; lon >= -180; lon -= stepDegrees) ring.push([lon, 90]);
  for (let lat = 90; lat >= -90; lat -= stepDegrees) ring.push([-180, lat]);
  return new Polygon({ rings: [ring], spatialReference: WGS84 });
}

/** Graticule lines (meridians and parallels) in WGS84, densified. */
export function graticule(spacing = 30, stepDegrees = 2): Polyline[] {
  const lines: Polyline[] = [];
  for (let lon = -180 + spacing; lon < 180; lon += spacing) {
    const path: number[][] = [];
    for (let lat = -90; lat <= 90; lat += stepDegrees) path.push([lon, lat]);
    lines.push(new Polyline({ paths: [path], spatialReference: WGS84 }));
  }
  for (let lat = -90 + spacing; lat < 90; lat += spacing) {
    const path: number[][] = [];
    for (let lon = -180; lon <= 180; lon += stepDegrees) path.push([lon, lat]);
    lines.push(new Polyline({ paths: [path], spatialReference: WGS84 }));
  }
  return lines;
}

/** The whole globe's extent in the map's projection. */
export function worldExtent(): Extent {
  return (projectOperator.execute(globeOutline(), VIEW_SR) as Polygon).extent!;
}

/**
 * Map scale that matches a familiar web-map zoom level (0 = whole world,
 * each level doubles the detail), so content files can keep using `mapZoom`.
 */
export function scaleForZoom(zoom: number): number {
  return 591657527.591555 / 2 ** zoom;
}
