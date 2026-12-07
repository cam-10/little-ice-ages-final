import * as projectOperator from "@arcgis/core/geometry/operators/projectOperator.js";
import Point from "@arcgis/core/geometry/Point.js";
import Polygon from "@arcgis/core/geometry/Polygon.js";
import Extent from "@arcgis/core/geometry/Extent.js";
import type { GeoBounds, ImageProjection } from "../../types/mapLayer";
import { VIEW_SR, WGS84, ensureProjection } from "./projection";

const R = 6378137; // Web Mercator sphere radius (m)
export const MAX_MERCATOR_LAT = 85.05112878;

export function latToMercY(lat: number): number {
  const clamped = Math.max(-MAX_MERCATOR_LAT, Math.min(MAX_MERCATOR_LAT, lat));
  return R * Math.log(Math.tan(Math.PI / 4 + (clamped * Math.PI) / 360));
}

/** Size of the grid (in output pixels) at which coordinates are projected exactly; pixels in between are interpolated. */
const GRID = 8;
const MAX_SIZE = 2048;

/**
 * Re-projects an exported map image into the explorer's map projection
 * (Equal Earth), so it lines up with the basemap at every latitude.
 *
 * The source image is either "EPSG:4326" (equal-degree rows and columns) or
 * "EPSG:3857" (Web Mercator rows). For every output pixel we find its
 * longitude/latitude (exactly at grid points via the SDK projection engine,
 * interpolated in between) and copy the matching source pixel. Pixels outside
 * the image's bounds stay transparent.
 */
export async function reprojectImageToView(
  img: HTMLImageElement,
  b: GeoBounds,
  projection: ImageProjection,
): Promise<{ canvas: HTMLCanvasElement; extent: Extent }> {
  await ensureProjection();

  // 1. Where do the image's bounds land in the map projection?
  const ring: number[][] = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) ring.push([b.west + ((b.east - b.west) * i) / steps, b.south]);
  for (let i = 0; i <= steps; i++) ring.push([b.east, b.south + ((b.north - b.south) * i) / steps]);
  for (let i = 0; i <= steps; i++) ring.push([b.east - ((b.east - b.west) * i) / steps, b.north]);
  for (let i = 0; i <= steps; i++) ring.push([b.west, b.north - ((b.north - b.south) * i) / steps]);
  const outline = projectOperator.execute(new Polygon({ rings: [ring], spatialReference: WGS84 }), VIEW_SR) as Polygon | null;
  if (!outline?.extent) throw new Error("The image bounds could not be projected onto the map.");
  const ext = outline.extent;

  // 2. Output canvas covering that area.
  const aspect = ext.height / ext.width;
  let outW = Math.min(MAX_SIZE, Math.max(512, img.naturalWidth));
  let outH = Math.round(outW * aspect);
  if (outH > MAX_SIZE) {
    outH = MAX_SIZE;
    outW = Math.round(outH / aspect);
  }

  // 3. Exact lon/lat at grid points (projected back from the map projection).
  const cols = Math.ceil(outW / GRID) + 1;
  const rows = Math.ceil(outH / GRID) + 1;
  const pts: Point[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = ext.xmin + ((Math.min(c * GRID, outW) + 0.5) / outW) * ext.width;
      const y = ext.ymax - ((Math.min(r * GRID, outH) + 0.5) / outH) * ext.height;
      pts.push(new Point({ x, y, spatialReference: VIEW_SR }));
    }
  }
  const projected = projectOperator.executeMany(pts, WGS84) as (Point | null)[];
  const lon = new Float64Array(rows * cols).fill(NaN);
  const lat = new Float64Array(rows * cols).fill(NaN);
  projected.forEach((p, i) => {
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y) && Math.abs(p.x) <= 180.0001 && Math.abs(p.y) <= 90.0001) {
      lon[i] = p.x;
      lat[i] = p.y;
    }
  });

  // 4. Source pixels.
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = srcW;
  srcCanvas.height = srcH;
  const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
  if (!srcCtx) throw new Error("Canvas is not available in this browser.");
  srcCtx.drawImage(img, 0, 0);
  const src = srcCtx.getImageData(0, 0, srcW, srcH).data;

  const yTop = projection === "EPSG:3857" ? latToMercY(b.north) : b.north;
  const yBottom = projection === "EPSG:3857" ? latToMercY(b.south) : b.south;
  const toSrcRow = (latitude: number) => {
    const v = projection === "EPSG:3857" ? latToMercY(latitude) : latitude;
    return ((yTop - v) / (yTop - yBottom)) * srcH;
  };

  // 5. Fill the output, interpolating lon/lat inside each grid cell.
  const out = document.createElement("canvas");
  out.width = outW;
  out.height = outH;
  const outCtx = out.getContext("2d");
  if (!outCtx) throw new Error("Canvas is not available in this browser.");
  const outData = outCtx.createImageData(outW, outH);
  const dst = outData.data;
  for (let py = 0; py < outH; py++) {
    const r0 = Math.min(Math.floor(py / GRID), rows - 2);
    const fy = (py - r0 * GRID) / Math.max(1, Math.min(GRID, outH - r0 * GRID));
    for (let px = 0; px < outW; px++) {
      const c0 = Math.min(Math.floor(px / GRID), cols - 2);
      const fx = (px - c0 * GRID) / Math.max(1, Math.min(GRID, outW - c0 * GRID));
      const i00 = r0 * cols + c0;
      const i01 = i00 + 1;
      const i10 = i00 + cols;
      const i11 = i10 + 1;
      const lo = (lon[i00] * (1 - fx) + lon[i01] * fx) * (1 - fy) + (lon[i10] * (1 - fx) + lon[i11] * fx) * fy;
      const la = (lat[i00] * (1 - fx) + lat[i01] * fx) * (1 - fy) + (lat[i10] * (1 - fx) + lat[i11] * fx) * fy;
      if (!Number.isFinite(lo) || !Number.isFinite(la)) continue; // outside the globe
      if (lo < b.west || lo > b.east || la < b.south || la > b.north) continue; // outside the image
      const sx = Math.min(srcW - 1, Math.max(0, Math.floor(((lo - b.west) / (b.east - b.west)) * srcW)));
      const sy = Math.min(srcH - 1, Math.max(0, Math.floor(toSrcRow(la))));
      const s = (sy * srcW + sx) * 4;
      const d = (py * outW + px) * 4;
      dst[d] = src[s];
      dst[d + 1] = src[s + 1];
      dst[d + 2] = src[s + 2];
      dst[d + 3] = src[s + 3];
    }
  }
  outCtx.putImageData(outData, 0, 0);
  return { canvas: out, extent: new Extent({ xmin: ext.xmin, ymin: ext.ymin, xmax: ext.xmax, ymax: ext.ymax, spatialReference: VIEW_SR }) };
}

export function loadImage(url: string, signal?: AbortSignal): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const onAbort = () => {
      img.src = "";
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    img.onload = () => {
      signal?.removeEventListener("abort", onAbort);
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Image could not be loaded: ${url}. Check the file path.`));
    img.src = url;
  });
}
