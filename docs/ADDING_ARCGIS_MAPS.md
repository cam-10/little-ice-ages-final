# Adding ArcGIS maps

There are two ways a student's map can get into the site:

- **Workflow A — ArcGIS-hosted:** the map/layer is published on ArcGIS Online and the site loads it live.
- **Workflow B — Exported:** the map is exported as an image (PNG/WebP) with known geographic
  edges and placed on the map as an overlay.

> **Map projection.** The explorer map uses the **Equal Earth** projection (EPSG:8857), an
> equal-area world map. You do **not** need to export in Equal Earth: feature layers,
> GeoJSON, map image services and the exported images described below are re-projected
> automatically. The one exception is *cached tile* services (see the table below).

Both are configured the same way: a `mapLayers` entry in the event file
(`src/content/events/samalas.ts`, `huaynaputina.ts`, `komagatake.ts`, `laki.ts` or `tambora.ts`) or, for layers shown with every event,
`src/content/globalLayers.ts`. The `source.type` tells the site how to load it.

Every layer entry needs:

```ts
{
  id: "tambora-ashfall",          // unique across the whole site
  category: "volcanic",           // "volcanic" or "social"
  title: "Ash-fall thickness, April 1815",
  description: "How it was made and what it shows.",
  source: { /* see below */ },
  opacity: 0.8,                   // optional, 0–1
  visibleByDefault: true,         // optional
  variable: { kind: "ash-fall", label: "Ash-fall thickness", units: "cm" },
  temporalCoverage: "April 1815",
  classification: "reconstructed", // observational | reconstructed | modeled | illustrative
  legend: { /* see "Legends" */ },
  sourceIds: ["some-reference-id"],
  preparedBy: ["Student Name"],
}
```

> Event maps appear only while their eruption is selected. There are no layer toggles: the
> explorer only has the "volcanic" and "social" categories, and both are always shown.

---

## Workflow A — ArcGIS-hosted layers

### 1. Make sure the item is public

In ArcGIS Online open the item → **Share** → **Everyone (public)**. Private or
organisation-only items will not load for visitors (they would be asked to sign in). The
map key (bottom-left of the map) will say *"This layer is not shared publicly"* if this is the problem.

### 2. Work out what kind of link you have

| The link looks like… | It is a… | Use `source.type` |
| --- | --- | --- |
| `…/FeatureServer/0` | Feature layer (points, lines, polygons) | `"feature-service"` |
| `…/FeatureServer` (no number) | Feature *service* — add `/0` (or the right layer number) | `"feature-service"` |
| `…/MapServer` | Map image service (dynamic) | `"map-image-service"` |
| `…/MapServer` with "Tile Info" / "Single Fused Map Cache: true" on its page | Tiled map service | `"tile-service"` ⚠️ |
| `…/VectorTileServer` | Vector tile service | `"vector-tile-service"` ⚠️ |
| `…/ImageServer` | Imagery service | `"imagery-service"` (or `"imagery-tile-service"` for tiled/cloud rasters) |
| `arcgis.com/home/item.html?id=<32 characters>` for a **layer** item | Portal item | `"portal-item"` with `itemId` |
| `arcgis.com/home/item.html?id=…` for a **Web Map**, or a Map Viewer link (`…/mapviewer/…webmap=…`) | Web Map | `"webmap"` with `itemId` |

⚠️ **Tiled services** (pre-rendered tiles) cannot be re-projected in the browser. Almost all of
them are in Web Mercator, so they will **not** appear on the Equal Earth map; the map key
explains this instead. Use the same data as a **feature layer** or a dynamic **map image
service** (`…/MapServer` without a cache), or export it as an image (Workflow B).

How to tell: open the item page on ArcGIS Online. The "Type" line says *Feature Layer*,
*Map Image Layer*, *Tile Layer*, *Imagery Layer*, *Vector Tile Layer* or *Web Map*. For
services, the **URL** box on the item page gives the link for the table above.

Examples:

```ts
source: {
  type: "feature-service",
  url: "https://services.arcgis.com/XXXX/arcgis/rest/services/Tambora_Ashfall/FeatureServer/0",
  // optional: filter features
  definitionExpression: "year = 1815",
  // optional: style it (otherwise the style saved in ArcGIS is used)
  style: { kind: "fill", color: "#d1572b", fillOpacity: 0.3, outlineColor: "#e8845e", width: 1 },
},
```

```ts
source: { type: "map-image-service", url: "https://…/arcgis/rest/services/Something/MapServer" },
```

```ts
source: { type: "portal-item", itemId: "0123456789abcdef0123456789abcdef" },
```

`style.kind` can be `"fill"` (polygons), `"line"`, `"arrow-line"` (lines with an arrowhead,
good for winds and currents) or `"point"`.

### Web Maps are different

A **Web Map** is a whole map — its own basemap, several layers, pop-ups — not a single layer.
It cannot simply be laid on top of the explorer map. Configure it as:

```ts
source: { type: "webmap", itemId: "0123456789abcdef0123456789abcdef" },
```

The map key then shows a **"View this map"** link that opens it in a separate
viewer. If you want it *on* the main map instead, open the Web Map in ArcGIS Online, find the
individual layer(s) it contains, and add each one as a `feature-service` / `portal-item` entry.

### Common problems (Workflow A)

| Message in the map key | Cause / fix |
| --- | --- |
| *not shared publicly (sign-in required)* | Share the item with Everyone. |
| *was not found* | Typo in the URL, or wrong layer number. Open the URL in a browser — it should show a service page. |
| *could not be reached (network or CORS)* | The server blocks other websites. Export the data as GeoJSON or an image into `public/content/` instead. |
| *If it is a Web Map, use type "webmap"* | You used `portal-item` with a Web Map item. |

---

## Workflow B — Exported maps

### Option B1: GeoJSON (vector shapes) — recommended for lines and polygons

In ArcGIS Pro: **Features To JSON** with "Output to GeoJSON" checked (or in ArcGIS Online:
*Export Data → GeoJSON*). Coordinates must be WGS84 longitude/latitude (the GeoJSON
default). Save it in `public/content/events/<event>/maps/` and:

```ts
source: {
  type: "geojson",
  url: "content/events/tambora/maps/jet-stream-1816.geojson",
  style: { kind: "arrow-line", color: "#9fd3cc", width: 1.6 },
},
```

### Option B2: Georeferenced image (PNG / WebP) — for rasters and finished map designs

1. **Export only the data layer**, not the basemap: turn the basemap off and export with a
   **transparent background** (PNG or WebP with transparency). Keep it at most
   **2048 × 2048 pixels**.
2. **Know the projection** the image was exported in:
   - *GCS WGS 1984* / *EPSG:4326* (equal spacing of degrees) → `projection: "EPSG:4326"`.
     **Recommended.**
   - *WGS 1984 Web Mercator (auxiliary sphere)* / *EPSG:3857* → `projection: "EPSG:3857"`.

   Either way the site re-projects the image into Equal Earth in the browser so it lines up.
   - Anything else (e.g. UTM, Robinson): re-export in one of the two above. The site refuses
     other projections rather than placing the image in the wrong spot.
3. **Write down the exact edges** of the exported image in decimal degrees — west, south,
   east, north. In ArcGIS Pro, set the layout/map frame *extent* to round numbers before
   export (e.g. west 40, east 150, south −45, north 25) — that makes this easy.
4. Save the file in `public/content/events/<event>/maps/` and add:

```ts
source: {
  type: "image-overlay",
  url: "content/events/tambora/maps/sst-anomaly-1816.png",
  bounds: { west: 40, south: -45, east: 150, north: 25 },
  projection: "EPSG:4326",
},
```

Rules for `bounds`: west < east, south < north, and the image must not cross the 180° line
(split it into two images). EPSG:4326 exports may cover the whole globe (−90 to 90);
EPSG:3857 exports cannot go beyond ±85° latitude.

If any of this is missing or invalid the layer is **not drawn** and the map key shows a
configuration warning explaining what to fix — the site never stretches an image across the
globe by guesswork. (The archived Krakatoa demo in `src/content/archive/krakatoa.ts` includes such an entry on purpose.)

**GeoTIFF / other GIS rasters** cannot be loaded directly by browsers. Either export a PNG as
above, or publish the raster to ArcGIS Online as a tiled imagery layer and use Workflow A.

### Option B3: A map that cannot be georeferenced

Finished layouts with legends, insets or unknown projections can still be shown — in a
separate image viewer instead of on the globe:

```ts
source: {
  type: "static-image",
  url: "content/events/krakatoa/maps/pressure-wave-layout.png",
  alt: "Describe the map for screen-reader users",
  caption: "Shown to visitors under the image",
},
```

---

## Legends

```ts
legend: {
  items: [
    { label: "Ash fall > 10 cm", color: "#d1572b", symbol: "fill" },   // fill | line | arrow | point
    { label: "Prevailing wind", color: "#9fd3cc", symbol: "arrow" },
  ],
  gradient: { colors: ["rgba(226,168,64,0)", "#e2a840"], minLabel: "0", maxLabel: "0.2" },
  note: "Short caveat shown in italics.",
}
```

## Attribution

Put the map's sources in `sourceIds` — both the student's own map entry (type `"map"`) and
the datasets it was built from. They appear in the layer's detail panel and on the Sources page.

## Checking alignment

After adding an overlay, switch it on and compare a coastline in your image with the basemap
at several zoom levels and at both the north and south edge. If it is shifted north/south,
the `projection` is probably wrong; if it is stretched, the `bounds` are wrong.

## Draw order

There are two categories, always shown: "social" is drawn under "volcanic"
(`drawOrder` in `src/content/layerCategories.ts`). Within a category, layers are drawn in the
order they are listed.

## Basemap, projection and API keys

The map is drawn in **Equal Earth (EPSG:8857)**. Esri's ready-made basemap tiles only
exist in Web Mercator, so the basemap is drawn from vector data instead: an ocean-coloured
globe, a 30° graticule and country shapes from Esri's public *World Countries (Generalized)*
feature service, with small country labels when zoomed in. Colours and the countries URL are
in `basemap` in `src/content/explorerSettings.ts`.

No key is needed. If your group needs a key for its own services, copy `.env.example` to
`.env.local` and set `VITE_ARCGIS_API_KEY`. Never commit keys to the repository.
