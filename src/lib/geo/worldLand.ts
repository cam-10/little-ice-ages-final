// Country shapes for the small d3 maps (the Home globe and the explorer's
// loading picture), from the same public Esri world-countries layer the
// explorer map uses, simplified (about 1° tolerance) because they are small.
import { geoArea } from "d3-geo";
import type { FeatureCollection, Position } from "geojson";
import { explorerSettings } from "../../content";

const COUNTRIES_GEOJSON =
  `${explorerSettings.basemap.countriesUrl}/query?where=1%3D1&outFields=FID&returnGeometry=true` +
  "&outSR=4326&maxAllowableOffset=1&geometryPrecision=1&f=geojson";

/**
 * GeoJSON from the server winds polygon rings counter-clockwise (RFC 7946),
 * but d3-geo treats that as "the whole sphere except this shape", which
 * paints the ocean green. Reverse the rings of any single polygon (country
 * or island part) that comes out larger than a hemisphere.
 */
function fixWinding(fc: FeatureCollection): FeatureCollection {
  const fix = (poly: Position[][]) => {
    if (geoArea({ type: "Polygon", coordinates: poly }) > 2 * Math.PI) poly.forEach((ring) => ring.reverse());
  };
  for (const f of fc.features) {
    const g = f.geometry;
    if (g?.type === "Polygon") fix(g.coordinates);
    else if (g?.type === "MultiPolygon") g.coordinates.forEach(fix);
  }
  return fc;
}

let landCache: Promise<FeatureCollection | null> | null = null;
export function loadLand(): Promise<FeatureCollection | null> {
  landCache ??= fetch(COUNTRIES_GEOJSON)
    .then((r) => (r.ok ? (r.json() as Promise<FeatureCollection>) : null))
    .then((fc) => (fc ? fixWinding(fc) : null))
    .catch(() => null);
  return landCache;
}
