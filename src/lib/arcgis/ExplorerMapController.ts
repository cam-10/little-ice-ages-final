// Owns the ArcGIS MapView for the Climate Explorer: basemap, category groups,
// volcano markers, regional-impact dots and event-specific layers. React talks to it
// through a handful of methods; it reports back through callbacks.
import ArcGISMap from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import GroupLayer from "@arcgis/core/layers/GroupLayer.js";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import type Layer from "@arcgis/core/layers/Layer.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import Extent from "@arcgis/core/geometry/Extent.js";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol.js";
import UniqueValueRenderer from "@arcgis/core/renderers/UniqueValueRenderer.js";
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils.js";
import type { VolcanicEvent } from "../../types/event";
import type { EventMapLayer, LayerCategory, LayerStatus } from "../../types/mapLayer";
import { configureArcGIS } from "./setup";
import { createLayer, LayerConfigError } from "./layerFactory";
import { layerPresentation } from "./layerConfig";
import { createEqualEarthBasemap, type BasemapSettings } from "./basemap";
import { ensureProjection, scaleForZoom, toViewPoint, VIEW_SR, worldExtent } from "./projection";

export interface MapCallbacks {
  onSelectEvent: (eventId: string) => void;
  onSelectRegion: (regionId: string) => void;
  onLayerStatus: (layerId: string, status: LayerStatus) => void;
  onBasemapError: (message: string) => void;
  /** The basemap (ocean, graticule and country shapes) has finished drawing for the first time. */
  onMapReady: () => void;
}

export interface LayerDisplayState {
  layerVisible: Record<string, boolean>;
  layerOpacity: Record<string, number>;
}

export interface MapSettings {
  basemap: BasemapSettings;
  categoryOrder: { id: LayerCategory; drawOrder: number }[];
}

const COLORS = {
  lava: "#a63a28",
  volcanoMuted: "#a39a91",
  impact: "#3e6f9e",
  text: "#2b2f36",
  textMuted: "#6b7079",
  white: "#ffffff",
  background: "#fafaf7", // page colour around the Equal Earth globe
  backgroundDark: "#161b22", // the same in dark mode
};

/** Most-zoomed-out and most-zoomed-in map scales. */
/**
 * A regional dot at (or right beside) the eruption site would hide under the volcano's
 * triangle, so it is drawn this many pixels to the left of it instead. Only the drawing
 * moves; the dot's coordinates are unchanged.
 */
const AT_VOLCANO_OFFSET_PX = -18;
/** Dots closer than this (in degrees) to the selected volcano count as "at the volcano". */
const AT_VOLCANO_DEGREES = 1.5;
/** Fallback zoom-out limit, used until the map knows its size (then see updateZoomOutLimit). */
const MIN_SCALE = scaleForZoom(0.6);
const MAX_SCALE = scaleForZoom(12);
/** Map scale per map unit (metre) per pixel, at the SDK's 96 dpi. */
const SCALE_PER_RES = 96 / 0.0254;
/** How much room is left around the globe at the furthest zoom-out (1 = edge to edge). */
const WORLD_FIT_MARGIN = 1.08;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export class ExplorerMapController {
  readonly view: MapView;
  private map: ArcGISMap;
  private groups = new Map<LayerCategory, GroupLayer>();
  private volcanoLayer = new GraphicsLayer({ id: "volcano-markers", title: "Volcanoes" });
  private impactLayer: FeatureLayer | null = null;
  /** Highlight ring around the selected regional-impact dot. */
  private selectionLayer = new GraphicsLayer({ id: "impact-selection", title: "Selected regional impact" });
  private impactIdsByOid = new Map<number, string>();
  private currentImpacts: VolcanicEvent["regionalImpacts"] = [];
  private currentVolcano: { longitude: number; latitude: number } | null = null;
  private volcanoPositions: { eventId: string; longitude: number; latitude: number }[] = [];
  /**
   * Volcano names are HTML text over the map (not map graphics), so they use the
   * site's own typeface. With nothing selected only the hovered volcano is named
   * (the list beside the map names them all); with an eruption selected, its name
   * stays shown.
   */
  private labelHost: HTMLElement | null = null;
  private labels = new Map<string, { el: HTMLSpanElement; point: Point }>();
  private selectedId: string | null = null;
  private hoveredId: string | null = null;
  private labelFrame = 0;
  /** Created layers by config id. Kept while the controller lives so revisiting an event is instant. */
  private cache = new Map<string, Layer>();
  private inFlight = new Map<string, AbortController>();
  private configs = new Map<string, EventMapLayer>();
  private activeIds: string[] = [];
  private generation = 0;
  private displayState: LayerDisplayState | null = null;
  private handles: { remove(): void }[] = [];
  private destroyed = false;
  /** Resolves once the projection engine is loaded (needed to place lon/lat points). */
  private ready: Promise<void>;
  private projectionReady = false;
  private loadCountries: () => Promise<Layer>;
  /** Furthest the map may zoom out: the whole globe just fits in the map box. */
  private zoomOutLimit = MIN_SCALE;
  /**
   * Where the map itself last moved to (to show an eruption or a regional dot). That spot
   * may lie past the globe's edge (to clear a side panel), so it is allowed and the map
   * does not slide away from it, hiding what it was moved to show.
   */
  private allowedCentre: Point | null = null;

  constructor(container: HTMLDivElement, private callbacks: MapCallbacks, settings: MapSettings) {
    configureArcGIS();
    this.ready = ensureProjection().then(() => {
      this.projectionReady = true;
    });

    const { basemap, loadCountries } = createEqualEarthBasemap(settings.basemap);
    this.loadCountries = loadCountries;

    // Category groups, drawn in drawOrder (lowest first = underneath).
    const ordered = [...settings.categoryOrder].sort((a, b) => a.drawOrder - b.drawOrder);
    for (const c of ordered) this.groups.set(c.id, new GroupLayer({ id: `group-${c.id}`, title: c.id, visibilityMode: "independent" }));
    this.groups.get("volcanic")!.add(this.volcanoLayer);

    this.map = new ArcGISMap({ basemap, layers: ordered.map((c) => this.groups.get(c.id)!) });

    this.view = new MapView({
      container,
      map: this.map,
      // Equal Earth (EPSG:8857): an equal-area world projection.
      spatialReference: VIEW_SR,
      center: { x: 0, y: 1_500_000, spatialReference: VIEW_SR },
      scale: scaleForZoom(1.6),
      background: { color: COLORS.background },
      constraints: { minScale: MIN_SCALE, maxScale: MAX_SCALE, rotationEnabled: false, snapToZoom: false },
      popupEnabled: false,
      // Our own zoom/home buttons replace the default widgets. Attribution is part of the view in SDK 5.x.
      ui: { components: [] },
      attributionVisible: true,
      highlights: [{ name: "default", color: COLORS.lava, haloOpacity: 0.9, fillOpacity: 0.15 }],
    });

    this.view.when(
      () => this.checkBasemap(),
      (err: Error) => {
        // An abort is only expected while the map is being torn down; otherwise it is a real failure.
        if (!this.destroyed) callbacks.onBasemapError(`The map could not start${err?.message ? `: ${err.message}` : "."}`);
      },
    );

    this.handles.push(this.view.on("click", (e) => void this.handleClick(e)));
    let pending = false;
    this.handles.push(
      this.view.on("pointer-move", (e) => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(async () => {
          pending = false;
          if (this.destroyed) return;
          try {
            const hit = await this.view.hitTest(e, { include: this.markerLayers() });
            const near = this.markersNear(e.x, e.y);
            const over = hit.results.length > 0 || near.impacts.length > 0 || near.volcanoes.length > 0;
            const hitVolcano = hit.results.find((r) => r.type === "graphic" && r.graphic.layer === this.volcanoLayer);
            const hitId = hitVolcano?.type === "graphic" ? (hitVolcano.graphic.attributes?.eventId as string | undefined) : undefined;
            this.setHovered(near.volcanoes[0]?.eventId ?? hitId ?? null);
            const container = this.view.container as HTMLElement | null;
            if (container) container.style.cursor = over ? "pointer" : "";
          } catch {
            /* ignore */
          }
        });
      }),
      this.view.on("pointer-leave", () => this.setHovered(null)),
      // Keep the HTML names on their volcanoes while the map pans, zooms or resizes.
      reactiveUtils.watch(
        () => [this.view.center?.x, this.view.center?.y, this.view.scale, this.view.width, this.view.height],
        () => this.scheduleLabels(),
      ),
      // Keep the globe on screen: no zooming out past it, no dragging away from it.
      reactiveUtils.watch(
        () => [this.view.width, this.view.height],
        () => this.updateZoomOutLimit(),
      ),
      // After a drag or zoom ends, slide back if the globe has been pulled away from the box.
      // (A moment later, so the map's own settling at the globe's edge has finished.)
      reactiveUtils.when(
        () => this.view.stationary,
        () => {
          window.setTimeout(() => {
            if (this.view.stationary) this.keepWorldInView();
          }, 120);
        },
      ),
    );
    void this.ready.then(() => {
      if (this.destroyed) return;
      // The map's centre must stay over the globe, so it can never be dragged off into empty space.
      this.setAllowedCentre(null);
      this.updateZoomOutLimit();
    });
  }

  /** Reports when the country shapes have drawn, or that they could not be loaded. */
  private async checkBasemap() {
    try {
      const countries = await this.loadCountries();
      if (this.destroyed) return;
      const layerView = await this.view.whenLayerView(countries);
      await reactiveUtils.whenOnce(() => !layerView.updating);
      if (!this.destroyed) this.callbacks.onMapReady();
    } catch {
      // An abort is only expected while the map is being torn down; otherwise it is a real failure.
      if (this.destroyed) return;
      this.callbacks.onBasemapError(
        "Country outlines could not be loaded (offline, or the map service is blocked). Event layers and markers still work.",
      );
    }
  }

  /** Screen x-offset for a regional dot: non-zero only for a dot sitting on the selected volcano. */
  private dotOffset(h: { longitude: number; latitude: number }) {
    const v = this.currentVolcano;
    if (!v) return 0;
    return Math.abs(h.longitude - v.longitude) < AT_VOLCANO_DEGREES && Math.abs(h.latitude - v.latitude) < AT_VOLCANO_DEGREES ? AT_VOLCANO_OFFSET_PX : 0;
  }

  private markerLayers(): Layer[] {
    return [this.volcanoLayer, ...(this.impactLayer ? [this.impactLayer] : [])];
  }

  /**
   * Fallback hit-testing by screen distance. The SDK's hitTest can briefly
   * return nothing while a layer is redrawing, so clicks near a
   * marker are resolved here instead.
   */
  private markersNear(x: number, y: number, radius = 16) {
    if (!this.projectionReady) return { impacts: [], volcanoes: [] };
    const near = (lon: number, lat: number, dx = 0) => {
      const p = this.view.toScreen(toViewPoint(lon, lat));
      return !!p && Math.hypot(p.x + dx - x, p.y - y) <= radius;
    };
    const social = this.groups.get("social")!.visible;
    const volcanic = this.groups.get("volcanic")!.visible;
    return {
      impacts: social ? [...this.currentImpacts].filter((h) => near(h.longitude, h.latitude, this.dotOffset(h))) : [],
      // Nearest first, so Samalas and Tambora (close together at world zoom) each answer to their own triangle.
      volcanoes: volcanic
        ? this.volcanoPositions
            .filter((v) => near(v.longitude, v.latitude))
            .map((v) => {
              const p = this.view.toScreen(toViewPoint(v.longitude, v.latitude));
              return { v, d: p ? Math.hypot(p.x - x, p.y - y) : Infinity };
            })
            .sort((a, b) => a.d - b.d)
            .map((o) => o.v)
        : [],
    };
  }

  private async handleClick(e: Parameters<MapView["hitTest"]>[0]) {
    // Fast path: resolve clicks near a marker by screen distance (no waiting on the renderer).
    if ("x" in e) {
      const { impacts, volcanoes } = this.markersNear(e.x, e.y);
      // A dot drawn beside the selected volcano wins over that volcano (re-selecting it would do nothing).
      const onlySelectedVolcano =
        volcanoes.length > 0 && volcanoes.every((v) => v.longitude === this.currentVolcano?.longitude && v.latitude === this.currentVolcano?.latitude);
      if (volcanoes.length && !(impacts.length && onlySelectedVolcano)) return this.callbacks.onSelectEvent(volcanoes[0].eventId);
      if (impacts.length === 1) return this.callbacks.onSelectRegion(impacts[0].id);
      if (impacts.length > 1) {
        // Several dots under the pointer: zoom in to separate them.
        void this.view.goTo({ target: this.view.toMap({ x: e.x, y: e.y }), scale: this.zoomedInScale(4) }).catch(() => {});
        return;
      }
    }
    const hit = await this.view.hitTest(e, { include: this.markerLayers() });
    for (const r of hit.results) {
      if (r.type !== "graphic") continue;
      const g = r.graphic;
      if (g.layer === this.volcanoLayer && g.attributes?.eventId) {
        this.callbacks.onSelectEvent(g.attributes.eventId);
        return;
      }
      if (this.impactLayer && g.layer === this.impactLayer) {
        const oid = g.getObjectId?.() ?? g.attributes?.ObjectID;
        const id = g.attributes?.impactId ?? (typeof oid === "number" ? this.impactIdsByOid.get(oid) : undefined);
        if (id) this.callbacks.onSelectRegion(id);
        return;
      }
    }
  }

  /**
   * Sets the zoom-out limit to the scale at which the whole globe fits the map box
   * (plus a small margin), so zooming out stops once the world is in view.
   */
  private updateZoomOutLimit() {
    if (this.destroyed || !this.projectionReady) return;
    const { width, height } = this.view;
    if (!width || !height) return;
    const world = worldExtent();
    const fit = Math.max(world.width / width, world.height / height) * SCALE_PER_RES * WORLD_FIT_MARGIN;
    this.zoomOutLimit = Math.max(fit, MAX_SCALE * 4);
    this.view.constraints.minScale = this.zoomOutLimit;
  }

  /**
   * If the view has been dragged so the globe no longer fills it (or, when the whole
   * globe fits, no longer sits in the middle), glide back to the nearest place where it does.
   */
  private keepWorldInView() {
    if (this.destroyed || !this.projectionReady || !this.view.center) return;
    const world = worldExtent();
    const halfW = (this.view.width * this.view.resolution) / 2;
    const halfH = (this.view.height * this.view.resolution) / 2;
    const a = this.allowedCentre;
    // Allowed range for the centre: where the globe fills the view, stretched to take in the
    // spot the map last moved itself to.
    const clamp = (v: number, min: number, max: number, mid: number, allow?: number) => {
      let lo = min > max ? mid : min;
      let hi = min > max ? mid : max;
      if (allow !== undefined) [lo, hi] = [Math.min(lo, allow), Math.max(hi, allow)];
      return Math.min(hi, Math.max(lo, v));
    };
    const { x, y } = this.view.center;
    const nx = clamp(x, world.xmin + halfW, world.xmax - halfW, (world.xmin + world.xmax) / 2, a?.x);
    const ny = clamp(y, world.ymin + halfH, world.ymax - halfH, (world.ymin + world.ymax) / 2, a?.y);
    if (Math.abs(nx - x) < this.view.resolution && Math.abs(ny - y) < this.view.resolution) return;
    void this.view
      .goTo(new Point({ x: nx, y: ny, spatialReference: VIEW_SR }), { animate: !prefersReducedMotion(), duration: 300 })
      .catch(() => {});
  }

  /**
   * Marks the spot the map is about to move itself to as allowed (null clears it), and lets
   * the view's centre go there even if it is past the globe's edge.
   */
  private setAllowedCentre(p: Point | null) {
    this.allowedCentre = p;
    if (this.destroyed || !this.projectionReady) return;
    const world = worldExtent();
    this.view.constraints.geometry = p
      ? world.clone().union(new Extent({ xmin: p.x - 1, ymin: p.y - 1, xmax: p.x + 1, ymax: p.y + 1, spatialReference: VIEW_SR }))
      : world;
  }

  /** Scale after zooming in by `factor` (e.g. 4 = two zoom levels), within limits. */
  private zoomedInScale(factor: number) {
    return Math.max(this.view.scale / factor, MAX_SCALE);
  }

  /**
   * Volcano markers: with an eruption selected, only that volcano is shown
   * (highlighted); with none selected, every volcano is shown so visitors can
   * see where they all are and click one.
   */
  setVolcanoes(events: VolcanicEvent[], selectedId: string | null) {
    this.volcanoLayer.removeAll();
    const shown = selectedId ? events.filter((e) => e.id === selectedId) : events;
    this.volcanoPositions = shown.map((e) => ({ eventId: e.id, longitude: e.location.longitude, latitude: e.location.latitude }));
    const graphics: Graphic[] = [];
    for (const e of shown) {
      const selected = e.id === selectedId;
      const geometry = toViewPoint(e.location.longitude, e.location.latitude);
      const attributes = { eventId: e.id, name: e.name };
      if (selected) {
        graphics.push(
          new Graphic({
            geometry,
            attributes,
            symbol: new SimpleMarkerSymbol({ style: "circle", size: 34, color: [166, 58, 40, 0.16], outline: { color: [166, 58, 40, 0.55], width: 1 } }),
          }),
        );
      }
      graphics.push(
        new Graphic({
          geometry,
          attributes,
          symbol: new SimpleMarkerSymbol({
            style: "triangle",
            size: selected ? 18 : 15,
            color: COLORS.lava,
            outline: { color: COLORS.white, width: 1.5 },
          }),
        }),
      );
    }
    this.volcanoLayer.addMany(graphics);
    this.selectedId = selectedId;
    this.buildLabels(events);
  }

  /** The element the volcano names are drawn into (laid over the map, the same size). */
  setLabelHost(host: HTMLElement | null) {
    this.labelHost = host;
    this.labels.clear();
    host?.replaceChildren();
  }

  private buildLabels(events: VolcanicEvent[]) {
    const host = this.labelHost;
    if (!host) return;
    host.replaceChildren();
    this.labels.clear();
    for (const e of events) {
      const el = document.createElement("span");
      el.className = "map-label";
      el.dataset.shown = "false";
      el.textContent = `${e.shortName ?? e.name} ${e.year}`;
      host.appendChild(el);
      this.labels.set(e.id, { el, point: toViewPoint(e.location.longitude, e.location.latitude) });
    }
    this.positionLabels();
  }

  private setHovered(id: string | null) {
    if (id === this.hoveredId) return;
    this.hoveredId = id;
    this.positionLabels();
  }

  private scheduleLabels() {
    if (this.labelFrame || this.destroyed) return;
    this.labelFrame = requestAnimationFrame(() => {
      this.labelFrame = 0;
      if (!this.destroyed) this.positionLabels();
    });
  }

  /** Gap in pixels between a volcano and the bottom of its name (clears the selection ring). */
  private labelGap(id: string) {
    return id === this.selectedId ? 19 : 11;
  }

  /** Places each shown name centred above its volcano, nudged sideways to stay inside the map. */
  private positionLabels() {
    if (this.destroyed) return;
    const { width, height } = this.view;
    for (const [id, { el, point }] of this.labels) {
      const shown = this.selectedId ? id === this.selectedId : id === this.hoveredId;
      const s = shown && this.projectionReady ? this.view.toScreen(point) : null;
      if (!s || s.x < 0 || s.y < 0 || s.x > width || s.y > height) {
        el.dataset.shown = "false";
        continue;
      }
      el.dataset.shown = "true";
      el.classList.toggle("map-label--selected", id === this.selectedId);
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const x = Math.min(Math.max(4, s.x - w / 2), Math.max(4, width - w - 4));
      const y = Math.max(4, s.y - this.labelGap(id) - h);
      el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
  }

  /**
   * Room each point needs on screen, in pixels: the selected volcano keeps space
   * for its name above it and its selection ring; a regional dot only needs its own size.
   */
  private fitPadding(event: VolcanicEvent) {
    const label = this.labels.get(event.id)?.el;
    const labelW = label?.offsetWidth || 110;
    const labelH = label?.offsetHeight || 18;
    // Generous room around the volcano so it reads as the subject, not a point on the edge.
    const half = Math.max(72, labelW / 2 + 28);
    return {
      volcano: { left: half, right: half, top: this.labelGap(event.id) + labelH + 28, bottom: 56 },
      dot: { left: 18, right: 18, top: 18, bottom: 18 },
    };
  }

  /** Replaces the regional-impact dots with the selected event's dots (none when nothing is selected). */
  private setImpacts(event: VolcanicEvent | null) {
    if (this.impactLayer) {
      this.groups.get("social")!.remove(this.impactLayer);
      this.impactLayer.destroy();
      this.impactLayer = null;
    }
    this.impactIdsByOid.clear();
    this.currentImpacts = event?.regionalImpacts ?? [];
    this.currentVolcano = event?.location ?? null;
    if (!event || !event.regionalImpacts.length) {
      this.setSelectedImpact(null);
      return;
    }
    const source = event.regionalImpacts.map((h, i) => {
      this.impactIdsByOid.set(i + 1, h.id);
      return new Graphic({
        geometry: new Point({ longitude: h.longitude, latitude: h.latitude }),
        attributes: { ObjectID: i + 1, impactId: h.id, title: h.title ?? "", locationName: h.locationName, atVolcano: this.dotOffset(h) ? 1 : 0 },
      });
    });
    this.impactLayer = new FeatureLayer({
      id: `impacts-${event.id}`,
      title: "Regional impacts",
      source,
      objectIdField: "ObjectID",
      geometryType: "point",
      spatialReference: { wkid: 4326 },
      fields: [
        { name: "ObjectID", type: "oid" },
        { name: "impactId", type: "string" },
        { name: "title", type: "string" },
        { name: "locationName", type: "string" },
        { name: "atVolcano", type: "integer" },
      ],
      outFields: ["*"],
      popupEnabled: false,
      // Every dot is drawn on its own (no clustering), so all of an eruption's places are visible at once.
      renderer: new UniqueValueRenderer({
        field: "atVolcano",
        defaultSymbol: new SimpleMarkerSymbol({ style: "circle", size: 13, color: COLORS.impact, outline: { color: COLORS.white, width: 2 } }),
        uniqueValueInfos: [
          {
            value: 1,
            symbol: new SimpleMarkerSymbol({
              style: "circle",
              size: 13,
              color: COLORS.impact,
              outline: { color: COLORS.white, width: 2 },
              xoffset: AT_VOLCANO_OFFSET_PX * 0.75, // symbol offsets are in points (1px = 0.75pt)
            }),
          },
        ],
      }),
    });
    this.groups.get("social")!.add(this.impactLayer);
    this.setSelectedImpact(null);
  }

  /** Draws a ring around the regional-impact dot whose blurb is open (or clears it). */
  setSelectedImpact(impactId: string | null) {
    if (!this.projectionReady) {
      void this.ready.then(() => !this.destroyed && this.setSelectedImpact(impactId));
      return;
    }
    const group = this.groups.get("social")!;
    if (!group.layers.includes(this.selectionLayer)) group.add(this.selectionLayer);
    group.reorder(this.selectionLayer, group.layers.length - 1);
    this.selectionLayer.removeAll();
    const impact = impactId ? this.currentImpacts.find((r) => r.id === impactId) : undefined;
    if (!impact) return;
    this.selectionLayer.add(
      new Graphic({
        geometry: toViewPoint(impact.longitude, impact.latitude),
        symbol: new SimpleMarkerSymbol({
          style: "circle",
          size: 24,
          color: [62, 111, 158, 0.12],
          outline: { color: COLORS.impact, width: 2 },
          xoffset: this.dotOffset(impact) * 0.75,
        }),
      }),
    );
  }

  /** Pixels on each edge of the map hidden by the overview card and other overlays; set by the canvas before showEvent. */
  private fitInsets = { top: 24, right: 24, bottom: 32, left: 56 };

  setFitInsets(insets: { top: number; right: number; bottom: number; left: number }) {
    this.fitInsets = insets;
  }

  /**
   * Centre and scale that fit the volcano, its name and every one of its
   * regional dots inside the part of the map not covered by the overview card
   * or side panel. The volcano keeps room for its name, so it is never left
   * clipped at an edge. Never zooms in closer than the event's own mapZoom,
   * nor out past the whole world.
   */
  private fitEventTarget(event: VolcanicEvent) {
    const pad = this.fitPadding(event);
    const items = [
      { p: toViewPoint(event.location.longitude, event.location.latitude), q: pad.volcano },
      ...event.regionalImpacts.map((h) => ({ p: toViewPoint(h.longitude, h.latitude), q: pad.dot })),
    ];
    const { width, height } = this.view;
    const inset = this.fitInsets;
    const margin = 12;
    const freeW = Math.max(120, width - inset.left - inset.right - 2 * margin);
    const freeH = Math.max(120, height - inset.top - inset.bottom - 2 * margin);
    const scalePerRes = this.view.scale / this.view.resolution;
    // Screen box (pixels, y down) around every point plus the room it needs, at a given resolution.
    const box = (res: number) => {
      let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
      for (const { p, q } of items) {
        const x = p.x / res;
        const y = -p.y / res;
        l = Math.min(l, x - q.left);
        r = Math.max(r, x + q.right);
        t = Math.min(t, y - q.top);
        b = Math.max(b, y + q.bottom);
      }
      return { l, r, t, b };
    };
    // Start at the closest allowed zoom and step out until everything fits.
    const maxRes = this.zoomOutLimit / scalePerRes;
    let res = Math.min(maxRes, scaleForZoom(event.mapZoom ?? 4) / scalePerRes);
    for (let i = 0; i < 120 && res < maxRes; i++) {
      const bx = box(res);
      if (bx.r - bx.l <= freeW && bx.b - bx.t <= freeH) break;
      res = Math.min(maxRes, res * 1.05);
    }
    const bx = box(res);
    // Put the middle of that box at the middle of the uncovered area (screen y runs down, map y runs up).
    const offX = (inset.left - inset.right) / 2;
    const offY = (inset.top - inset.bottom) / 2;
    const target = new Point({ x: ((bx.l + bx.r) / 2 - offX) * res, y: -((bx.t + bx.b) / 2 - offY) * res, spatialReference: VIEW_SR });
    this.setAllowedCentre(target);
    return { target, scale: res * scalePerRes };
  }

  /** Refits to the event only if the volcano or one of its dots is off-screen or under an overlay. */
  fitEventIfHidden(event: VolcanicEvent) {
    void this.ready.then(() => {
      if (this.destroyed) return;
      const { width, height } = this.view;
      const i = this.fitInsets;
      const pad = this.fitPadding(event);
      const items = [{ p: event.location, q: pad.volcano }, ...event.regionalImpacts.map((h) => ({ p: h, q: pad.dot }))];
      // Hidden = a point, or the room it needs (the volcano's name), is off-screen or under an overlay.
      const hidden = items.some(({ p, q }) => {
        const s = this.view.toScreen(toViewPoint(p.longitude, p.latitude));
        return !s || s.x - q.left < i.left || s.x + q.right > width - i.right || s.y - q.top < i.top || s.y + q.bottom > height - i.bottom;
      });
      if (hidden) void this.view.goTo(this.fitEventTarget(event), { animate: !prefersReducedMotion(), duration: 700, easing: "ease-in-out" }).catch(() => {});
    });
  }

  /**
   * Brings a regional-impact dot into view when its blurb opens. If the dot is
   * off-screen or would sit under the side panel (`covered` = pixels hidden on
   * each edge of the map), the map pans, keeping its zoom, so the dot sits in
   * the middle of the part of the map that is still visible. A dot that is
   * already clearly visible is left where it is.
   */
  revealImpact(impactId: string, covered: { top: number; right: number; bottom: number; left: number }) {
    void this.ready.then(() => {
      if (this.destroyed) return;
      const impact = this.currentImpacts.find((r) => r.id === impactId);
      const dot = impact && this.view.toScreen(toViewPoint(impact.longitude, impact.latitude));
      if (!dot) return;
      const { width, height } = this.view;
      const margin = 36;
      const free = { left: covered.left + margin, right: width - covered.right - margin, top: covered.top + margin, bottom: height - covered.bottom - margin };
      if (dot.x >= free.left && dot.x <= free.right && dot.y >= free.top && dot.y <= free.bottom) return;
      // Move the map so the dot lands at the centre of the visible area.
      const visibleCentre = { x: (covered.left + width - covered.right) / 2, y: (covered.top + height - covered.bottom) / 2 };
      const newCentre = this.view.toMap({ x: dot.x - (visibleCentre.x - width / 2), y: dot.y - (visibleCentre.y - height / 2) });
      if (!newCentre) return;
      this.setAllowedCentre(newCentre);
      void this.view.goTo({ target: newCentre }, { animate: !prefersReducedMotion(), duration: 600, easing: "ease-in-out" }).catch(() => {});
    });
  }

  /**
   * Shows an event: markers, regional-impact dots and its map layers. Layers from a
   * previous event are removed from the map (kept in the cache). Results of
   * loads that finish after the visitor has moved on are discarded.
   */
  showEvent(event: VolcanicEvent | null, allEvents: VolcanicEvent[], extraLayers: EventMapLayer[], state: LayerDisplayState, animate = true) {
    const gen = ++this.generation;
    this.displayState = state;
    // Markers are placed with the projection engine, so wait until it is loaded.
    void this.ready.then(() => {
      if (gen === this.generation && !this.destroyed) this.showEventNow(event, allEvents, extraLayers, state, animate);
    });
  }

  private showEventNow(event: VolcanicEvent | null, allEvents: VolcanicEvent[], extraLayers: EventMapLayer[], state: LayerDisplayState, animate: boolean) {
    const gen = this.generation;
    this.setVolcanoes(allEvents, event?.id ?? null);
    this.setImpacts(event);

    // Event maps only appear for a selected eruption.
    const wanted = event ? [...event.mapLayers, ...extraLayers] : [];
    const wantedIds = new Set(wanted.map((l) => l.id));
    for (const c of wanted) this.configs.set(c.id, c);

    // Cancel loads for layers no longer wanted; detach their layers.
    for (const [id, ctrl] of this.inFlight) {
      if (!wantedIds.has(id)) {
        ctrl.abort();
        this.inFlight.delete(id);
      }
    }
    for (const id of this.activeIds) {
      if (wantedIds.has(id)) continue;
      const layer = this.cache.get(id);
      const cfg = this.configs.get(id);
      if (layer && cfg) this.groups.get(cfg.category)?.remove(layer);
    }
    this.activeIds = wanted.map((l) => l.id);

    for (const cfg of wanted) {
      if (layerPresentation(cfg.source) === "viewer") {
        this.callbacks.onLayerStatus(cfg.id, { state: "viewer" });
        continue;
      }
      const cached = this.cache.get(cfg.id);
      if (cached) {
        this.attach(cfg, cached);
        this.callbacks.onLayerStatus(cfg.id, { state: "ready" });
        continue;
      }
      if (this.inFlight.has(cfg.id)) continue;
      const ctrl = new AbortController();
      this.inFlight.set(cfg.id, ctrl);
      this.callbacks.onLayerStatus(cfg.id, { state: "loading" });
      createLayer(cfg, ctrl.signal)
        .then((layer) => {
          this.inFlight.delete(cfg.id);
          if (this.destroyed) {
            layer.destroy();
            return;
          }
          this.cache.set(cfg.id, layer);
          // Only attach if the layer still belongs to the current selection.
          if (this.activeIds.includes(cfg.id)) {
            this.attach(cfg, layer);
            this.view
              .whenLayerView(layer)
              .then(() => this.callbacks.onLayerStatus(cfg.id, { state: "ready" }))
              .catch((err: Error) => this.callbacks.onLayerStatus(cfg.id, { state: "error", message: `Layer could not be drawn: ${err.message}` }));
          }
        })
        .catch((err: Error) => {
          this.inFlight.delete(cfg.id);
          if (err.name === "AbortError" || this.destroyed) return;
          this.callbacks.onLayerStatus(cfg.id, {
            state: err instanceof LayerConfigError ? "config-error" : "error",
            message: err.message,
          });
        });
    }

    this.applyDisplayState(state);

    if (gen === this.generation) {
      // Zoom to the selected volcano and all of its regional dots, or out to the whole globe when none is selected.
      this.view
        .when(() => this.view.goTo(event ? this.fitEventTarget(event) : (this.setAllowedCentre(null), worldExtent().expand(1.04)), { animate: animate && !prefersReducedMotion(), duration: 900, easing: "cubic-in-out" }))
        .catch(() => {
          /* interrupted by another navigation or by unmount */
        });
    }
  }

  /** Adds a layer to its category group in configuration order. */
  private attach(cfg: EventMapLayer, layer: Layer) {
    const group = this.groups.get(cfg.category);
    if (!group) return;
    const order = this.activeIds.filter((id) => this.configs.get(id)?.category === cfg.category);
    if (!group.layers.includes(layer)) group.add(layer);
    // Config order bottom→top; marker layers always stay on top.
    order.forEach((id, i) => {
      const l = this.cache.get(id);
      if (l && group.layers.includes(l)) group.reorder(l, i);
    });
    const markers = this.markerLayers().filter((m) => group.layers.includes(m));
    for (const m of markers) group.reorder(m, group.layers.length - 1);
    if (this.displayState) this.applyLayerState(cfg, layer, this.displayState);
  }

  private applyLayerState(cfg: EventMapLayer, layer: Layer, state: LayerDisplayState) {
    layer.visible = state.layerVisible[cfg.id] ?? cfg.visibleByDefault ?? true;
    layer.opacity = state.layerOpacity[cfg.id] ?? cfg.opacity ?? 0.8;
  }

  /** Applies per-layer visibility and opacity without reloading anything. Both categories are always shown. */
  applyDisplayState(state: LayerDisplayState) {
    this.displayState = state;
    for (const group of this.groups.values()) group.visible = true;
    for (const id of this.activeIds) {
      const layer = this.cache.get(id);
      const cfg = this.configs.get(id);
      if (layer && cfg) this.applyLayerState(cfg, layer, state);
    }
  }

  /** Fits the whole Equal Earth globe on screen. */
  goHome() {
    void this.ready
      .then(() => this.setAllowedCentre(null))
      .then(() => this.view.goTo(worldExtent().expand(1.04), { animate: !prefersReducedMotion(), duration: 700 }))
      .catch(() => {});
  }

  zoomBy(delta: number) {
    const scale = Math.min(this.zoomOutLimit, Math.max(MAX_SCALE, this.view.scale / 2 ** delta));
    void this.view.goTo({ scale }, { animate: !prefersReducedMotion(), duration: 300 }).catch(() => {});
  }

  focusEvent(event: VolcanicEvent) {
    void this.ready
      .then(() =>
        this.view.goTo(this.fitEventTarget(event), { animate: !prefersReducedMotion(), duration: 700 }),
      )
      .catch(() => {});
  }

  /** Colour around the globe: matches the page in light or dark mode. */
  setBackground(dark: boolean) {
    if (this.destroyed) return;
    this.view.background = { color: dark ? COLORS.backgroundDark : COLORS.background } as unknown as MapView["background"]; // autocast, as in the constructor
  }

  destroy() {
    this.destroyed = true;
    if (this.labelFrame) cancelAnimationFrame(this.labelFrame);
    this.labelHost?.replaceChildren();
    for (const ctrl of this.inFlight.values()) ctrl.abort();
    this.inFlight.clear();
    for (const h of this.handles) h.remove();
    this.handles = [];
    // Destroying the view also destroys the map and every layer in it.
    for (const layer of this.cache.values()) if (!layer.destroyed && !this.isOnMap(layer)) layer.destroy();
    this.cache.clear();
    this.view.destroy();
  }

  private isOnMap(layer: Layer) {
    for (const g of this.groups.values()) if (g.layers.includes(layer)) return true;
    return false;
  }
}
