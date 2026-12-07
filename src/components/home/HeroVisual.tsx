import { useEffect, useMemo, useState } from "react";
import { geoArea, geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import type { FeatureCollection, Position } from "geojson";
import { events, explorerSettings } from "../../content";

// Same public Esri world-countries layer the explorer map uses, simplified
// (about 1° tolerance) because the globe is small.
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
function loadLand(): Promise<FeatureCollection | null> {
  landCache ??= fetch(COUNTRIES_GEOJSON)
    .then((r) => (r.ok ? (r.json() as Promise<FeatureCollection>) : null))
    .then((fc) => (fc ? fixWinding(fc) : null))
    .catch(() => null);
  return landCache;
}

const SIZE = { w: 600, h: 460 };
const CENTRE: [number, number] = [110, 8]; // longitude, latitude facing the viewer (Indonesia / East Asia)

/**
 * Decorative hero globe: real continent outlines on an orthographic globe,
 * with the exhibit's volcanoes that face the viewer.
 * If the country data cannot be loaded, the globe is drawn without land.
 */
export function HeroVisual({ className = "" }: { className?: string }) {
  const [land, setLand] = useState<FeatureCollection | null>(null);
  useEffect(() => {
    let alive = true;
    void loadLand().then((fc) => alive && setLand(fc));
    return () => {
      alive = false;
    };
  }, []);

  const { path, projection } = useMemo(() => {
    const projection = geoOrthographic()
      .rotate([-CENTRE[0], -CENTRE[1]])
      .scale(190)
      .translate([300, 250])
      .clipAngle(90);
    return { projection, path: geoPath(projection) };
  }, []);

  const sphere = path({ type: "Sphere" }) ?? undefined;
  const grid = path(geoGraticule10()) ?? undefined;
  const landPath = land ? path(land) ?? undefined : undefined;
  const volcanoes = events
    .filter((e) => geoDistance([e.location.longitude, e.location.latitude], CENTRE) < Math.PI / 2 - 0.15)
    .map((e) => ({ id: e.id, xy: projection([e.location.longitude, e.location.latitude]) }))
    .filter((v): v is { id: string; xy: [number, number] } => !!v.xy);

  return (
    <svg viewBox={`0 0 ${SIZE.w} ${SIZE.h}`} className={className} aria-hidden>
      <circle cx="300" cy="250" r="214" fill="none" stroke="var(--color-paper-3)" />
      <path d={sphere} fill={explorerSettings.basemap.oceanColor} />
      <path d={grid} fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.8" />
      {landPath && (
        <path
          d={landPath}
          fill={explorerSettings.basemap.landColor}
          stroke={explorerSettings.basemap.borderColor}
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      )}
      {/* volcanoes in the exhibit that face the viewer */}
      {volcanoes.map(({ id, xy: [x, y] }) => (
        <path key={id} d={`M${x - 6} ${y + 5} L${x} ${y - 6} L${x + 6} ${y + 5} Z`} fill="#c4673e" stroke="#fff" strokeWidth="1.2" />
      ))}
    </svg>
  );
}
