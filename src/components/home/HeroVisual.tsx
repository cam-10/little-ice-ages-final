import { useEffect, useMemo, useRef, useState } from "react";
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

const SIZE = { w: 600, h: 520 };
const C = { x: 300, y: 250, r: 200 };
/** Starting view: longitude, latitude facing the viewer (Indonesia / East Asia). */
const START: [number, number] = [110, 8];
/** Slow turn, one revolution every two minutes, so all six volcanoes come round. */
const DEG_PER_SECOND = 3;
/** Redraw at most this often while turning (the land outline is recomputed each frame). */
const FRAME_MS = 50;

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Turns the globe slowly while it is on screen and the tab is visible. Stays
 * still for visitors who ask for reduced motion.
 */
function useTurningLongitude(ref: React.RefObject<SVGSVGElement | null>) {
  const [lon, setLon] = useState(START[0]);
  useEffect(() => {
    if (reducedMotion()) return;
    let visible = true;
    let raf = 0;
    let last = 0;
    let current = START[0];
    // Pause while scrolled out of view (where the browser can tell; otherwise keep turning).
    const io =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            last = 0;
          });
    if (io && ref.current) io.observe(ref.current);
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) {
        last = 0;
        return;
      }
      if (!last) last = t;
      if (t - last < FRAME_MS) return;
      // Earth turns west to east, so the view moves to the east (lower longitudes come into view from the left).
      current = (current - ((t - last) / 1000) * DEG_PER_SECOND + 360) % 360;
      last = t;
      setLon(current);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [ref]);
  return lon;
}

/**
 * Decorative hero globe: real continent outlines on a softly shaded,
 * slowly turning orthographic globe, with the exhibit's volcanoes marked as
 * they face the viewer. If the country data cannot be loaded, the globe is
 * drawn without land.
 */
export function HeroVisual({ className = "" }: { className?: string }) {
  const [land, setLand] = useState<FeatureCollection | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lon = useTurningLongitude(svgRef);
  useEffect(() => {
    let alive = true;
    void loadLand().then((fc) => alive && setLand(fc));
    return () => {
      alive = false;
    };
  }, []);

  const graticule = useMemo(() => geoGraticule10(), []);
  const centre: [number, number] = [lon, START[1]];
  const projection = geoOrthographic().rotate([-centre[0], -centre[1]]).scale(C.r).translate([C.x, C.y]).clipAngle(90);
  const path = geoPath(projection);

  const sphere = path({ type: "Sphere" }) ?? undefined;
  const grid = path(graticule) ?? undefined;
  const landPath = land ? path(land) ?? undefined : undefined;
  const volcanoes = events
    .map((e) => {
      const d = geoDistance([e.location.longitude, e.location.latitude], centre);
      const xy = d < Math.PI / 2 - 0.08 ? projection([e.location.longitude, e.location.latitude]) : null;
      // Fade markers in and out near the edge of the globe instead of popping.
      const opacity = Math.max(0, Math.min(1, (Math.PI / 2 - 0.08 - d) / 0.25));
      return { id: e.id, xy, opacity };
    })
    .filter((v): v is { id: string; xy: [number, number]; opacity: number } => !!v.xy);

  return (
    <svg ref={svgRef} viewBox={`0 0 ${SIZE.w} ${SIZE.h}`} className={className} aria-hidden>
      <defs>
        {/* Light from the upper left, a darker rim: reads as a sphere without changing the ocean or land colours. */}
        <radialGradient id="globe-light" cx="36%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#1c4587" stopOpacity="0.22" />
        </radialGradient>
        <radialGradient id="globe-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1f2430" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#1f2430" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Soft shadow under the globe: it sits slightly lifted off the page. */}
      <ellipse cx={C.x} cy={C.y + C.r + 34} rx={C.r * 0.78} ry={18} fill="url(#globe-shadow)" />
      <path d={sphere} fill={explorerSettings.basemap.oceanColor} />
      <path d={grid} fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.6" />
      {landPath && (
        <path
          d={landPath}
          fill={explorerSettings.basemap.landColor}
          stroke={explorerSettings.basemap.borderColor}
          strokeWidth="0.5"
          strokeLinejoin="round"
        />
      )}
      <path d={sphere} fill="url(#globe-light)" />
      <circle cx={C.x} cy={C.y} r={C.r} fill="none" stroke="#1c4587" strokeOpacity="0.18" />
      {/* The exhibit's volcanoes on the side facing the viewer */}
      {volcanoes.map(({ id, xy: [x, y], opacity }) => (
        <g key={id} opacity={opacity}>
          <circle cx={x} cy={y} r={11} fill="#c4673e" fillOpacity="0.16" />
          <path d={`M${x - 7} ${y + 5.5} L${x} ${y - 7} L${x + 7} ${y + 5.5} Z`} fill="#c4673e" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
}
