# Content submission checklist

Use one copy of this list for each batch of material a student submits.

**Student(s):** ____________________ **Date received:** __________ **Integrated by:** __________

## 1. Event identification
- [ ] Which eruption? Event ID: `________________` (existing, or new → [ADDING_EVENTS.md](ADDING_EVENTS.md))
- [ ] Year / start date confirmed and cited
- [ ] Volcano latitude/longitude in decimal degrees (S and W negative), cited

## 2. Map file or link
- [ ] Category: volcanic / social
- [ ] ArcGIS link → type identified (feature / map image / tile / imagery / portal item / **web map**) — [ADDING_ARCGIS_MAPS.md](ADDING_ARCGIS_MAPS.md)
- [ ] ArcGIS item shared **publicly**
- [ ] OR exported file: PNG/WebP with transparent background, ≤ 2048 px, or GeoJSON
- [ ] Scientific variable named precisely (SO₂ ≠ sulfate aerosol ≠ aerosol optical depth) with units
- [ ] Time period the map represents
- [ ] Classification: observational / reconstructed / modeled / illustrative
- [ ] Legend information

## 3. Geographic reference details (exported images)
- [ ] Projection: EPSG:4326 or EPSG:3857 (otherwise re-export, or use `static-image`)
- [ ] Bounds: west ____ south ____ east ____ north ____ (decimal degrees; EPSG:3857 exports within ±85°)
- [ ] ArcGIS link is a feature layer or map image service, not a cached tile service (tiles can't be shown on the Equal Earth map)
- [ ] Alignment checked against the basemap coastlines at several zoom levels

## 4. Regional-impact blurb (one per dot) — [ADDING_REGIONAL_IMPACTS.md](ADDING_REGIONAL_IMPACTS.md)
- [ ] Place name as visitors should see it
- [ ] Latitude/longitude of the place *described*: ________ , ________ (S and W negative)
- [ ] Optional title / subtitle
- [ ] Blurb of 1–3 short paragraphs; every claim cited `[@id]`
- [ ] Dot checked on the map (correct place, not hidden under a volcano marker)

## 5. Volcano overview / class video
- [ ] Overview: description, climate & atmosphere, social & historical significance, sources — [ADDING_EVENTS.md](ADDING_EVENTS.md)
- [ ] Card preview (`summary`) updated
- [ ] Class video: MP4 in `public/content/intro-video/` or YouTube ID; captions/transcript — [ADDING_INTRO_VIDEO.md](ADDING_INTRO_VIDEO.md)

## 6. Description / written sections
- [ ] Section kind(s) and titles
- [ ] Every factual claim has an inline citation `[@id]`
- [ ] Social consequences are linked to evidence; no implied causation without support
- [ ] Images have alt text, captions and credits
- [ ] Status set (`draft` → `reviewed` once checked by the group)

## 7. Citations
- [ ] All sources added to `src/content/references.ts` with full details
- [ ] DOIs/URLs open correctly
- [ ] Status `verified` only after checking against the original

## 8. Dataset metadata (chart data)
- [ ] CSV columns named; time format accepted; missing values blank/NA
- [ ] Variable, units, resolution, geographic scope, classification
- [ ] `isDemo: false`; source reference added — [ADDING_DATASETS.md](ADDING_DATASETS.md)

## 9. Attribution & licensing
- [ ] Permission/licence for every image, map, dataset, music and footage
- [ ] Credits recorded (`credit`, `preparedBy`, `creators`, references)

## 10. Final quality check
- [ ] `npm run validate` — no errors; warnings understood
- [ ] Explorer: select the event → map layers, blue dots and their blurbs, charts, overview card and "Read more" all correct
- [ ] Sources page: new entries appear and filter correctly
- [ ] `npm run build` succeeds
- [ ] Demo/placeholder material for this item removed
