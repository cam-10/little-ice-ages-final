import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { geoEqualEarth, geoGraticule, geoPath } from "d3-geo";
import type { FeatureCollection } from "geojson";
import { events, explorerSettings } from "../../content";
import { loadLand } from "../../lib/geo/worldLand";
import { useTheme } from "../../lib/theme";

const GRATICULE = geoGraticule().step([30, 30])();
const SPHERE = { type: "Sphere" } as const;

/**
 * A still picture of the world map (same Equal Earth projection, colours and
 * volcano triangles) shown while the interactive map loads, so the box is never
 * empty. It fades out once the real map has drawn, then unmounts. Not a map
 * layer: it is never shown together with the interactive map.
 */
export function MapPlaceholder({ visible }: { visible: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [land, setLand] = useState<FeatureCollection | null>(null);
  const [gone, setGone] = useState(false);
  const [theme] = useTheme();
  const b = explorerSettings.basemap;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let alive = true;
    void loadLand().then((fc) => alive && setLand(fc));
    return () => {
      alive = false;
    };
  }, []);

  // Shown again if the map is reloaded ("Try again"); with reduced motion there is no fade to wait for.
  useEffect(() => {
    if (visible) setGone(false);
    else if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setGone(true);
  }, [visible]);

  const drawn = useMemo(() => {
    const { w, h } = size;
    if (!w || !h) return null;
    // Fit the whole globe like the map's world view (a 2% margin on each side).
    const m = Math.min(w, h) * 0.02;
    const projection = geoEqualEarth().fitExtent(
      [
        [m, m],
        [w - m, h - m],
      ],
      SPHERE,
    );
    const path = geoPath(projection);
    return {
      sphere: path(SPHERE) ?? "",
      graticule: path(GRATICULE) ?? "",
      land: land ? path(land) ?? "" : "",
      volcanoes: events.map((e) => ({ id: e.id, p: projection([e.location.longitude, e.location.latitude]) })),
    };
  }, [size, land]);

  if (gone) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-[4] transition-opacity duration-500 ease-out motion-reduce:transition-none ${visible ? "opacity-100" : "opacity-0"}`}
      style={{ background: theme === "dark" ? "#161b22" : "#fafaf7" }}
      onTransitionEnd={() => !visible && setGone(true)}
    >
      {drawn && (
        <svg width={size.w} height={size.h} className="block">
          <path d={drawn.sphere} fill={b.oceanColor} stroke="#93b1cf" strokeWidth={0.8} />
          <path d={drawn.graticule} fill="none" stroke={b.graticuleColor} strokeWidth={0.6} />
          {drawn.land && <path d={drawn.land} fill={b.landColor} stroke={b.borderColor} strokeWidth={0.5} strokeOpacity={0.7} />}
          {drawn.volcanoes.map(({ id, p }) =>
            p ? <path key={id} d={`M${p[0] - 6.5},${p[1] + 5} L${p[0]},${p[1] - 6.5} L${p[0] + 6.5},${p[1] + 5} Z`} fill="#a63a28" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" /> : null,
          )}
        </svg>
      )}
    </div>
  );
}
