// Generates the ILLUSTRATIVE demo map asset used by the explorer: a stylised
// ash-fall shape for Tambora (public/content/events/tambora/maps/).
// It is not derived from any data. (The temperature graphs use real data —
// see src/content/datasets.ts.)
// Run with:  npm run demo-assets
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const DEMO_NOTE = "Illustrative demo shape — not historical data";

function write(path, contents) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
  console.log("wrote", path);
}

// Small deterministic PRNG so the demo file is reproducible.
function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const round = (v, d = 3) => Number(v.toFixed(d));

// Smooth blob polygon around a centre (lon/lat), radii in degrees.
function blob(cx, cy, rx, ry, wobble = 0.18, n = 64, seed = 1) {
  const r = mulberry32(seed);
  const phases = [r() * 6.28, r() * 6.28, r() * 6.28];
  const ring = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + wobble * (Math.sin(a * 2 + phases[0]) * 0.5 + Math.sin(a * 3 + phases[1]) * 0.3 + Math.sin(a * 5 + phases[2]) * 0.2);
    ring.push([round(cx + Math.cos(a) * rx * k, 3), round(cy + Math.sin(a) * ry * k, 3)]);
  }
  ring[ring.length - 1] = ring[0];
  return { type: "Polygon", coordinates: [ring] };
}

write(
  "public/content/events/tambora/maps/ashfall-zone-demo.geojson",
  JSON.stringify(
    {
      type: "FeatureCollection",
      demo: DEMO_NOTE,
      features: [
        {
          type: "Feature",
          properties: { note: "illustrative demo shape", label: "Illustrative zone" },
          geometry: blob(118.3, -7.6, 5.5, 2.4, 0.15, 56, 11),
        },
      ],
    },
    null,
    1,
  ),
);
