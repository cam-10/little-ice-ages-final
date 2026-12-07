# Regional-impact dots and blurbs

Each **blue dot** on the map is one place affected by the selected eruption. Clicking it
opens a short written blurb in a panel beside the map. Dots belong to one eruption and only
appear when that eruption is selected.

Dots are about **specific places**. The eruption as a whole is described in the volcano
overview instead ([ADDING_EVENTS.md](ADDING_EVENTS.md)).

---

## Where they live

In the eruption's file in `src/content/events/`, inside `regionalImpacts: [ … ]`.
Currently every entry is a placeholder, for example:

```ts
  regionalImpacts: [
    placeholderImpact("tambora-ireland", "Ireland", 53.3, -7.9),
  ],
```

## Replacing a placeholder with a real blurb

Replace the `placeholderImpact(...)` line with a full entry:

```ts
  regionalImpacts: [
    {
      id: "tambora-ireland",               // unique across the site; keep it if replacing a placeholder
      title: "Regional impact",            // optional heading
      subtitle: "1816–1817",               // optional
      locationName: "Ireland",             // shown to visitors
      latitude: 53.3,                      // decimal degrees, north positive
      longitude: -7.9,                     // decimal degrees, east positive, WEST NEGATIVE
      summary: `A short description of what happened here, with a citation for each claim [@source-id].

A second paragraph if needed — separate paragraphs with a blank line.`,
      sourceIds: ["source-id"],            // sources listed under the blurb
      authors: ["Student Name"],           // optional
      image: {                             // optional
        src: "content/events/tambora/images/ireland.jpg",
        alt: "Describe the image",
        credit: "Archive name",
      },
      status: "reviewed",                  // "demo-placeholder" | "draft" | "reviewed"
    },
  ],
```

Keep blurbs short: one to three short paragraphs. Only describe effects that your sources
connect to the eruption, and say when a link is uncertain.

## Adding a new dot

Add another entry to the same list (separated by a comma). You can have as many as you like;
dots that overlap when zoomed out are grouped into a numbered circle that zooms in when clicked.

To place an **empty** dot first and write it later (ID, event ID, place name, latitude, longitude):

```ts
    emptyImpact("laki-egypt", "laki-1783", "Egypt", 30.04, 31.24),
```

An empty dot shows only its place name and "Regional impact information will be added by
students." To fill it in, replace the `emptyImpact(...)` line with a full entry (above),
keeping the same `id`. These empty dots are already on the map, waiting for students:

| Eruption | Empty dots |
| --- | --- |
| Samalas (1257) | `samalas-england` (England), `samalas-japan` (Japan) |
| Huaynaputina (1600) | `huaynaputina-russia` (Russia) |
| Laki (1783) | `laki-egypt` (Egypt), `laki-england` (England) |

The older `placeholderImpact(...)` entries show a generic placeholder sentence; replace them
the same way.

## Finding coordinates

Right-click the place in Google Maps or OpenStreetMap and copy the coordinates. Use the
place being *described*. Do not put a dot exactly on the volcano, because the volcano marker
sits on top. Move it a little.

## Citations

Every `[@id]` in the blurb and every ID in `sourceIds` must exist in
`src/content/references.ts`. See [REFERENCES_GUIDE.md](REFERENCES_GUIDE.md). A missing ID is
shown in red as "missing source" on the page, and `npm run validate` reports it.

## Checking

1. `npm run validate`
2. In the explorer, select the eruption, make sure **Social Impacts** is on, zoom in, and
   check the dot is over the right place.
3. Click it: the panel shows the right place, title and blurb; citations link to the Sources page.
4. The dot is also listed under "Read more" → "Regional impacts on the map".
