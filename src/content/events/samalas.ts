import { defineEvent, writtenImpact } from "../define";

/**
 * EVENT — Samalas, 1257 (Lombok, Indonesia).
 * Overview and regional blurbs written by the group (LIA Final Project Planning Doc).
 * The exact eruption date is uncertain, so only the year is given.
 */
const OVERVIEW = "The Samalas volcano, located on Lombok Island in Indonesia, erupted in 1257 CE and is recognized as one of the largest volcanic eruptions of the historical period (Lavigne et al., 2013). Samalas was recorded as having a Volcanic Explosivity Index  of 7 (Malawani et al., 2022) and an estimated Volcanic Stratospheric Sulfur Injection of 126 Tg of sulfur (Vidal et al., 2016). The eruption released substantial amounts of sulfur dioxide into the stratosphere, where it then formed sulfate aerosols which reduced incoming solar radiation from reaching the troposphere. This process contributed significantly to global surface cooling. The environmental consequences experienced were most prominent in the northern hemisphere in the following years after which included unusual cold summers and incessant rains (Lavigne et al., 2013). These unfavorable weather conditions contributed to devastating floods and poor harvests, causing further destruction of settlements and political instability among communities (Lavigne et al., 2013). Most notably in the city of Pamataman that was described as being swept away to sea (Malawani et al., 2022).";

export default defineEvent({
  id: "samalas-1257",
  name: "Samalas (Rinjani Volcanic Complex)",
  shortName: "Samalas",
  year: 1257,
  dateLabel: "1257 (exact date uncertain)",
  chartWindow: [1257, 1260],
  location: {
    name: "Lombok, Indonesia",
    country: "Indonesia",
    latitude: -8.41,
    longitude: 116.44,
  },
  mapZoom: 4,
  // Preview in the map card (shortened on screen) — the same text as the overview.
  summary: OVERVIEW,
  summaryStatus: "draft",
  overview: {
    description: OVERVIEW,
    sourceIds: ["lavigne-2013", "malawani-2022", "vidal-2016"],
    status: "draft",
  },
  // Regional-impact dots: id, place name, latitude, longitude, blurb, sources.
  regionalImpacts: [
    writtenImpact("samalas-indonesia", "Indonesian Archipelago", -8.65, 116.32, "In 1257, Mount Samalas collapsed in one of the largest eruptions of recent history (Lavigne et al., 2013). The volcano’s Pyroclastic flows - the fast moving current of volcanic gas, pumice, and ash - swept the island of Lombok and buried settlements. The ash from the eruption fell on both Bali and Java, neighboring Indonesian islands (Lavigne et al., 2013). A vast caldera was formed where Mount Samals had collapsed, and later filled to become a lake now known as Segara Anak. The city of Pamatman was destroyed, but was believed to have been the capital city of the Lombok Kingdom before the eruption (Malawani et al., 2022). The land has since recovered, providing fertile volcanic soils and a sustainable place to live.", ["lavigne-2013", "malawani-2022"]),
    writtenImpact("samalas-england", "England (especially London)", 51.51, -0.13, "As a result of the sulfur aerosols released during the eruption of Mount Samalas, the Northern Hemisphere experienced significant changes in its environment (Vidal et al., 2016). This is especially true in England, where the summer of 1258 became one of its coolest in centuries along with an increased amount of rainfall (Guillet et al., 2017). This bad weather led to failed harvests, and significant deaths due to hunger especially amongst the poor (Stothers, 2000). This same year, the community began a revolt against its king. While the famine did not cause the revolt, it likely heightened the distrust of higher powers as they were struggling to eat and survive.", ["vidal-2016", "guillet-2017", "stothers-2000"]), // London
    writtenImpact("samalas-japan", "Japan", 35.32, 139.55, "Records from Kamakura describe cold weather, flooding and crop failure between 1257 and 1258 (Guillet et al., 2017). This lines up with the multi-year Shoka famine, along with other disasters including a major earthquake in 1257. The military government and population were both strained, causing urgency and chaos amongst the people. The turbulent decades and the continuous disasters cause many to turn to religion, eventually producing devotional movements that shaped Japanese Buddhism for multiple centuries.", ["guillet-2017"]), // Kamakura
    writtenImpact("samalas-greenland-antarctica", "Greenland & Antarctica", 72.58, -38.46, "The extreme quantity of sulfur released into the atmosphere during the Samalas eruption caused a veil of aerosols to form (Vidal et al., 2016) . Ice cores from Greenland and Antarctica record a very noticeable sulfate spike between 1258 and 1259, one of the strongest spikes in the last 2,000 years (Sigl et al., 2015). The ice cores from these regions are how scientists first identified that a major unidentified eruption had occurred years before it was traced back to Samalas.", ["vidal-2016", "sigl-2015"]), // Greenland ice sheet
  ],
  mapLayers: [],
  // Every source the group listed for Samalas.
  sourceIds: ["lavigne-2013", "malawani-2022", "vidal-2016", "stothers-2000", "guillet-2017", "miller-2012", "sigl-2015"],
});
