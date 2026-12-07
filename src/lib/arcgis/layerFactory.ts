// LAYER FACTORY — turns a map-layer configuration entry into an ArcGIS layer.
// The UI never creates ArcGIS layers directly; it hands configs to this module.
// To support a new kind of source, add a case here and to MapLayerSource.
import type Layer from "@arcgis/core/layers/Layer.js";
import GeoJSONLayer from "@arcgis/core/layers/GeoJSONLayer.js";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import MapImageLayer from "@arcgis/core/layers/MapImageLayer.js";
import TileLayer from "@arcgis/core/layers/TileLayer.js";
import VectorTileLayer from "@arcgis/core/layers/VectorTileLayer.js";
import ImageryLayer from "@arcgis/core/layers/ImageryLayer.js";
import ImageryTileLayer from "@arcgis/core/layers/ImageryTileLayer.js";
import MediaLayer from "@arcgis/core/layers/MediaLayer.js";
import ImageElement from "@arcgis/core/layers/support/ImageElement.js";
import ExtentAndRotationGeoreference from "@arcgis/core/layers/support/ExtentAndRotationGeoreference.js";
import PortalItem from "@arcgis/core/portal/PortalItem.js";
import Portal from "@arcgis/core/portal/Portal.js";
import LayerModule from "@arcgis/core/layers/Layer.js";
import SimpleRenderer from "@arcgis/core/renderers/SimpleRenderer.js";
import SimpleFillSymbol from "@arcgis/core/symbols/SimpleFillSymbol.js";
import SimpleLineSymbol from "@arcgis/core/symbols/SimpleLineSymbol.js";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol.js";
import LineSymbolMarker from "@arcgis/core/symbols/LineSymbolMarker.js";
import Color from "@arcgis/core/Color.js";
import type { EventMapLayer, ImageProjection, VectorStyle } from "../../types/mapLayer";
import { assetUrl } from "../assets";
import { loadImage, reprojectImageToView } from "./geo";
import { VIEW_SR } from "./projection";
import { checkLayerConfig, layerPresentation } from "./layerConfig";

export class LayerConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LayerConfigError";
  }
}

function withAlpha(color: string, alpha: number): Color {
  const c = new Color(color);
  c.a = alpha;
  return c;
}

/** Builds a simple renderer from the student-friendly VectorStyle. */
export function rendererFromStyle(style: VectorStyle): SimpleRenderer {
  const width = style.width ?? 1.5;
  const lineStyle = style.dashed ? "dash" : "solid";
  switch (style.kind) {
    case "fill":
      return new SimpleRenderer({
        symbol: new SimpleFillSymbol({
          color: withAlpha(style.color, style.fillOpacity ?? 0.35),
          outline: new SimpleLineSymbol({ color: style.outlineColor ?? style.color, width, style: lineStyle }),
        }),
      });
    case "line":
      return new SimpleRenderer({ symbol: new SimpleLineSymbol({ color: style.color, width, style: lineStyle, cap: "round" }) });
    case "arrow-line":
      return new SimpleRenderer({
        symbol: new SimpleLineSymbol({
          color: style.color,
          width,
          style: lineStyle,
          cap: "round",
          marker: new LineSymbolMarker({ style: "arrow", placement: "end", color: style.color }),
        }),
      });
    case "point":
      return new SimpleRenderer({
        symbol: new SimpleMarkerSymbol({
          color: style.color,
          size: style.size ?? 8,
          outline: { color: style.outlineColor ?? "#0b1220", width: 1 },
        }),
      });
  }
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
}

/**
 * Creates and loads the ArcGIS layer for one config entry.
 * Throws LayerConfigError for configuration mistakes and a normal Error
 * (with a friendly message) for network/service failures.
 */
export async function createLayer(config: EventMapLayer, signal?: AbortSignal): Promise<Layer> {
  const problem = checkLayerConfig(config);
  if (problem) throw new LayerConfigError(problem);
  if (layerPresentation(config.source) === "viewer") {
    throw new LayerConfigError("This item opens in the separate map viewer, not as an overlay.");
  }

  const common = { id: config.id, title: config.title, opacity: config.opacity ?? 0.8 };
  const s = config.source;
  let layer: Layer;

  switch (s.type) {
    case "geojson":
      layer = new GeoJSONLayer({
        ...common,
        url: assetUrl(s.url),
        popupEnabled: false,
        ...(s.style ? { renderer: rendererFromStyle(s.style) } : {}),
      });
      break;
    case "feature-service":
      layer = new FeatureLayer({
        ...common,
        url: s.url,
        popupEnabled: false,
        outFields: ["*"],
        ...(s.definitionExpression ? { definitionExpression: s.definitionExpression } : {}),
        ...(s.style ? { renderer: rendererFromStyle(s.style) } : {}),
      });
      break;
    case "map-image-service":
      layer = new MapImageLayer({ ...common, url: s.url });
      break;
    case "tile-service":
      layer = new TileLayer({ ...common, url: s.url });
      break;
    case "vector-tile-service":
      layer = new VectorTileLayer({ ...common, url: s.url });
      break;
    case "imagery-service":
      layer = new ImageryLayer({ ...common, url: s.url });
      break;
    case "imagery-tile-service":
      layer = new ImageryTileLayer({ ...common, url: s.url });
      break;
    case "portal-item": {
      const portalItem = new PortalItem({ id: s.itemId, ...(s.portalUrl ? { portal: new Portal({ url: s.portalUrl }) } : {}) });
      try {
        layer = await LayerModule.fromPortalItem({ portalItem });
      } catch (err) {
        throw new Error(
          `Could not open ArcGIS item ${s.itemId}. If it is a Web Map, use type "webmap" instead. (${friendlyError(err)})`,
        );
      }
      layer.set({ id: config.id, title: config.title, opacity: common.opacity });
      break;
    }
    case "image-overlay": {
      const img = await loadImage(assetUrl(s.url), signal);
      throwIfAborted(signal);
      // Exports (EPSG:4326 or 3857) are re-projected into the map's Equal Earth projection so they line up.
      const { canvas, extent } = await reprojectImageToView(img, s.bounds!, s.projection as ImageProjection);
      throwIfAborted(signal);
      layer = new MediaLayer({
        ...common,
        spatialReference: VIEW_SR,
        source: [new ImageElement({ image: canvas, georeference: new ExtentAndRotationGeoreference({ extent }) })],
      });
      break;
    }
    default:
      throw new LayerConfigError(`Unsupported source type "${(s as { type: string }).type}".`);
  }

  throwIfAborted(signal);
  try {
    await layer.load(signal ? { signal } : undefined);
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      layer.destroy();
      throw err;
    }
    layer.destroy();
    throw new Error(friendlyError(err));
  }
  // Cached (tiled) services cannot be re-projected by the browser; they only show if published in Equal Earth.
  const tileSR = (layer as Layer & { tileInfo?: { spatialReference?: { wkid?: number } } }).tileInfo?.spatialReference?.wkid;
  if (tileSR !== undefined && tileSR !== VIEW_SR.wkid && s.type !== "imagery-tile-service") {
    layer.destroy();
    throw new LayerConfigError(
      `This tiled service is published in a different projection (WKID ${tileSR}) and cannot be shown on the Equal Earth map. Use the service's map image (dynamic) or feature layer version instead, or export the map as an image.`,
    );
  }
  return layer;
}

/** Translates common ArcGIS / network errors into advice a maintainer can act on. */
export function friendlyError(err: unknown): string {
  const e = err as { message?: string; name?: string; details?: { httpStatus?: number; messageCode?: string } };
  const msg = e?.message ?? String(err);
  const status = e?.details?.httpStatus;
  if (status === 401 || status === 403 || /token|auth|identity|not authorized|499/i.test(msg))
    return "This layer is not shared publicly (sign-in required). Share it with Everyone in ArcGIS Online, or export it as an image.";
  if (status === 404 || /not found|404/i.test(msg)) return "The file or service was not found. Check the URL or file path.";
  if (/cors|cross-origin|network|failed to fetch/i.test(msg))
    return "The service could not be reached (network or CORS). Check the URL in a browser, or download the data into public/content.";
  return msg || "Unknown error while loading the layer.";
}
