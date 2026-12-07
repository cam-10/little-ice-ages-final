import { defineEvent, placeholderImpact, placeholderOverview } from "../define";

/**
 * ARCHIVED — not shown on the site. Files in src/content/archive/ are not
 * loaded. To restore this event, move this file back to src/content/events/
 * and widen `timeRange` in src/content/explorerSettings.ts to include 1883.
 *
 * DEMO EVENT — Krakatoa, 1883.
 * Demonstrates: a GeoJSON ocean layer, a global aerosol band, an exported map
 * WITHOUT georeferencing (opens in the image viewer instead of being overlaid),
 * and an intentionally incomplete layer entry that produces a clear warning.
 */
export default defineEvent({
  id: "krakatoa-1883",
  name: "Krakatoa (Krakatau)",
  shortName: "Krakatoa",
  year: 1883,
  startDate: "1883-08-26",
  endDate: "1883-08-27",
  dateLabel: "August 1883 (climactic phase)",
  chartWindow: [1883.6, 1886],
  location: {
    name: "Sunda Strait, Indonesia",
    country: "Indonesia",
    latitude: -6.1,
    longitude: 105.42,
  },
  mapZoom: 5,
  summary:
    "Demonstration text awaiting student review. Krakatoa, in the Sunda Strait between Java and Sumatra, erupted catastrophically in August 1883. The group will replace this summary with reviewed, cited text.",
  summaryStatus: "demo-placeholder",
  overview: { ...placeholderOverview(), sourceIds: [] },
  sections: [
    {
      id: "krakatoa-overview",
      kind: "overview",
      title: "Overview",
      status: "demo-placeholder",
      body: "Placeholder overview. Replace with reviewed text and citations.",
    },
    {
      id: "krakatoa-atmosphere",
      kind: "atmosphere",
      title: "Atmospheric effects",
      status: "demo-placeholder",
      body: "Placeholder. Describe atmospheric effects documented in the group's sources.",
    },
  ],
  mapLayers: [],
  regionalImpacts: [placeholderImpact("krakatoa-western-java", "Banten coast, western Java", -6.45, 106.05)],
  sourceIds: [],
});
