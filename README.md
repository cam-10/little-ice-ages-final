# Volcanoes, Climate & Society

An interactive "digital museum exhibit" about the climatic and social impacts of major
historical volcanic eruptions, built for a university class project.

Visitors pick one of six eruptions (Samalas 1257, Huaynaputina 1600, Komagatake 1640, Parker 1641, 
Laki 1783, Tambora 1815) on a **timeline**, the **world map** or one of **two synchronised
climate charts**; every part of the page follows that selection. A **volcano overview** card
gives the big picture, and clickable **blue dots** on the map open short written
**regional-impact** blurbs. With no eruption selected the map shows every volcano; selecting
one shows only that volcano and its dots. There are no layer toggles. The homepage hosts the
**class introduction video**.

> **Everything currently in the site is demonstration material.** Charts use invented
> data, maps are stylised shapes, the video and blurbs are placeholders, and texts are marked
> "Demo text — awaiting student review". All of it is labelled on screen as illustrative.

---

## Quick start

You need **Node.js 20 or newer** (LTS recommended — <https://nodejs.org>).

```bash
npm install
```

```bash
npm run dev
```

Then open <http://localhost:5173>. The page reloads automatically when you save a file.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm test` | Run all automated tests |
| `npm run validate` | Check the content files (IDs, coordinates, sources, missing files) |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Build the production site into `dist/` |
| `npm run preview` | Serve the built `dist/` folder locally to check it |
| `npm run demo-assets` | Re-generate the illustrative demo CSVs/maps |

The map uses the **Equal Earth** projection (an equal-area world map). It needs an internet
connection: the ArcGIS SDK and the country shapes are loaded from Esri. No API key or login
is needed. Optionally, put an ArcGIS API key in `.env.local` (see `.env.example`).

---

## Where things live

```
public/content/                 ← FILES (images, maps, video, CSV data)
  events/<event>/images|maps/
  intro-video/                  ← the class introduction video
  datasets/*.csv
src/content/                    ← TEXT & SETTINGS (edit these, not the components)
  events/<event>.ts             ← one file per eruption: overview, regional blurbs, map layers
  introVideo.ts                 ← homepage class video settings
  archive/                      ← unused events (Krakatoa), not loaded
  references.ts                 ← bibliography
  datasets.ts                   ← the temperature graphs
  contributors.ts, site.ts      ← About page / footer
  layerCategories.ts            ← names & descriptions of the five map categories
  globalLayers.ts               ← map layers shown for every event
  explorerSettings.ts           ← time range, default event, basemap
docs/                           ← step-by-step guides for maintainers
src/components, src/lib, ...    ← website code (you should not need to edit this)
```

**Student content goes only in `public/content/` and `src/content/`.** Adding a new eruption
means adding one file in `src/content/events/` — no component changes.

### Guides

| Task | Guide |
| --- | --- |
| Edit a volcano overview, or add an eruption | [docs/ADDING_EVENTS.md](docs/ADDING_EVENTS.md) |
| Add a regional-impact dot and blurb | [docs/ADDING_REGIONAL_IMPACTS.md](docs/ADDING_REGIONAL_IMPACTS.md) |
| Upload the class introduction video | [docs/ADDING_INTRO_VIDEO.md](docs/ADDING_INTRO_VIDEO.md) |
| Add ArcGIS maps (hosted or exported) | [docs/ADDING_ARCGIS_MAPS.md](docs/ADDING_ARCGIS_MAPS.md) |
| Replace the chart data | [docs/ADDING_DATASETS.md](docs/ADDING_DATASETS.md) |
| Add and cite sources | [docs/REFERENCES_GUIDE.md](docs/REFERENCES_GUIDE.md) |
| Checklist for each student submission | [docs/CONTENT_CHECKLIST.md](docs/CONTENT_CHECKLIST.md) |

While `npm run dev` is running, a **"Content check"** button in the bottom-left corner lists
any problems in the content files. On a deployed site, add `?contentcheck` to the URL to see it.

---

## Deploying

The site is static: `npm run build` produces a `dist/` folder that any static host can serve.

- **Netlify** — build command `npm run build`, publish directory `dist`. (`public/_redirects` is included.)
- **Vercel** — import the repository; framework "Vite". (`vercel.json` is included.)
- **GitHub Pages** — the site must know its sub-path. Build with
  `VITE_BASE=/<repository-name>/ npm run build` (on Windows PowerShell:
  `$env:VITE_BASE="/<repository-name>/"; npm run build`) and publish `dist/`.
  A `404.html` copy of the app is created automatically so page refreshes work.

---

## How it works (for the curious)

- **React + TypeScript + Vite**, styled with **Tailwind CSS**, routing with **React Router**.
- **ArcGIS Maps SDK for JavaScript** (`@arcgis/core`) draws the map. All ArcGIS code lives in
  `src/lib/arcgis/`. `layerFactory.ts` turns a layer *configuration* into the right ArcGIS layer
  type, so switching from exported images to ArcGIS-hosted layers is a content change only.
  `ExplorerMapController.ts` manages the map, markers, layer lifecycle and cancels stale loads
  when the visitor switches events.
- **Charts** are drawn as SVG with `d3-scale`/`d3-shape` rather than a charting library, because
  the four panels must share one *numeric* year axis with identical margins, a shared cursor,
  click-to-year and drag-to-zoom. (Recharts was considered; its category-based sync and click
  handling made exact alignment harder.)
- **State**: one reducer (`src/state/explorerState.ts`) holds the selected event (or none),
  opacity, open regional blurb and chart range. Chart hover is kept local to the charts so it never
  triggers map work.
- **Content validation** (`src/lib/validation/validateContent.ts`) runs at start-up; a broken
  event is hidden and reported instead of crashing the site.

### Tests

`npm test` runs unit tests (sorting, snapping, CSV parsing, missing data, layer configuration,
validation, state) and interaction tests that render the explorer in a simulated browser
(five eruptions, timeline ↔ charts ↔ map state, zoom, selecting and clearing an eruption, regional-impact panel,
overview, homepage video). The ArcGIS map itself is
replaced by a stub in those tests; it was checked manually in a real browser.
