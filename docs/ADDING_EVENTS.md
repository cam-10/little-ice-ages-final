# Volcanic events and their overviews

The exhibit has five eruptions. Each one is **one file** in `src/content/events/`:

| Event ID (never change) | File | Eruption |
| --- | --- | --- |
| `samalas-1257` | `samalas.ts` | Samalas — 1257 — Lombok, Indonesia |
| `huaynaputina-1600` | `huaynaputina.ts` | Huaynaputina — 1600 — Peru |
| `komagatake-1640` | `komagatake.ts` | Komagatake (Hokkaido-Komagatake) — 1640 — Hokkaido, Japan |
| `laki-1783` | `laki.ts` | Laki — 1783 — Iceland |
| `tambora-1815` | `tambora.ts` | Tambora — 1815 — Sumbawa, Indonesia |

Every file has the same parts:

| Part | What it is | Shown where |
| --- | --- | --- |
| `summary` | 2–3 sentence preview | The **Volcano overview** card on the map |
| `overview` | The **big picture**: the eruption, broad climate effects, overall significance | "Read more" |
| `regionalImpacts` | **Local/regional** effects, one blue dot each | Click a dot → side panel. See [ADDING_REGIONAL_IMPACTS.md](ADDING_REGIONAL_IMPACTS.md) |
| `mapLayers` | Event maps shown while this eruption is selected | The map. See [ADDING_ARCGIS_MAPS.md](ADDING_ARCGIS_MAPS.md) |
| `sourceIds` | Sources about the event as a whole | "Read more" → Sources |
| `sections` | *Optional* extra detail | "Read more" → More detail |

Keep the two kinds of writing separate: the overview explains the eruption as a whole; a
regional blurb explains what happened in one place.

> Tip: keep `npm run dev` running while you edit. The page updates when you save, and the
> **Content check** button (bottom-left) lists mistakes. Run `npm run validate` before publishing.

---

## Editing a volcano overview

Open the event's file and replace the placeholder. The new events currently use
`overview: { ...placeholderOverview(), sourceIds: [] }` — replace that whole line with:

```ts
  overview: {
    description: `What kind of eruption it was, when, how long, and how we know [@source-id].

A second paragraph if needed — separate paragraphs with a blank line.`,
    climaticImpacts: "Broader atmospheric and climatic effects, with citations [@source-id].",
    socialSignificance: "Overall social or historical significance, with citations [@source-id].",
    image: {                                   // optional
      src: "content/events/huaynaputina/images/crater.jpg",
      alt: "Describe the image for visitors who cannot see it",
      caption: "Optional caption",
      credit: "Photographer / archive",
    },
    sourceIds: ["source-id"],                  // sources listed under the overview
    authors: ["Student Name"],
    status: "reviewed",                        // "demo-placeholder" | "draft" | "reviewed"
  },
```

Also update the short `summary` (the card preview) and set `summaryStatus` to `"reviewed"`.
`climaticImpacts`, `socialSignificance` and `image` are optional — leave out what you do not have.
Every citation ID must exist in `src/content/references.ts` ([REFERENCES_GUIDE.md](REFERENCES_GUIDE.md)).

While a field still says `status: "demo-placeholder"` or `"draft"`, visitors see a small
"awaiting review" label.

## Event details you may need to change

```ts
  year: 1600,                    // whole number; positions the event on the timeline and charts
  startDate: "1600-02-19",       // optional ISO date; makes the chart line more precise
  dateLabel: "February 1600",    // what visitors read
  chartWindow: [1600.13, 1603],  // optional: years shaded on the charts after the eruption
  location: { name: "…", country: "…", latitude: -16.61, longitude: -70.85 },
  mapZoom: 4,                    // how close the map zooms when the eruption is selected
```

Coordinates are decimal degrees: **south and west are negative**. Cite the source of the
location (e.g. the Smithsonian Global Volcanism Program).

## Map layers for each event

Each event file has a `mapLayers: [ … ]` list. Add one entry per map, with `category` set to
`"volcanic"` (e.g. ash fall) or `"social"` (place-based maps). Event maps appear only while that
eruption is selected; there are no toggles. Full instructions and examples: [ADDING_ARCGIS_MAPS.md](ADDING_ARCGIS_MAPS.md).

## Files for an event

```
public/content/events/<event>/
  images/   ← photos for the overview or blurbs
  maps/     ← exported maps (PNG/WebP/GeoJSON)
```

Folders exist for Laki and Tambora; create `samalas/`, `huaynaputina/` and `komagatake/`
the first time you need them.

## Testing

1. `npm run validate` — fix every **error**, read every **warning**.
2. Open `http://localhost:5173/explorer?event=<event-id>` and check: timeline marker, overview
   card (name, date, location), "Read more", the blue dots, any event maps, and the terracotta
   line on the charts at the right year.
3. `npm run build` once before publishing.

## Adding, removing or archiving an event

- **Add**: copy one of the event files, give it a new `id`, and save it in `src/content/events/`.
  It appears automatically, in date order. Widen `timeRange` in
  `src/content/explorerSettings.ts` if it falls outside 1200–1850.
- **Archive**: move the file to `src/content/archive/` (it is then not loaded). Krakatoa (1883)
  is archived there and can be restored by moving it back and widening `timeRange`.
- **Default event** when the explorer opens: `defaultEventId` in `src/content/explorerSettings.ts`.
