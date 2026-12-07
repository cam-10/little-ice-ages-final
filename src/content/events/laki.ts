import { defineEvent, emptyImpact } from "../define";

/**
 * EVENT — Laki, 1783.
 * Overview written by the group (LIA Final Project Planning Doc).
 * Regional blurbs have not been written yet, so the dots are empty.
 */
const OVERVIEW = "The Laki eruption occurred in southern Iceland from May 1783 to May 1785, with at least 14 eruption episodes occurring along the 27km fissure in the area around Mount Laki. It produced about 14.7km^2 of lava (Thordarson & Self, 1993), some of the largest lava volume on any eruption on Earth in the last millennium (Kleemann, 2023). Its impacts stemmed from the 122 megatons of Sulfur Dioxide released in its eruption, mostly in the form of low sulfuric haze and not high stratospheric veils like in other notable high climate-impact eruptions (Thordarson & Self, 2003). (following portion needs citing) While the Grímsvötn events are commonly known as the “eruption of Mount Laki”, the actual Mount Laki itself did not erupt, but rather the area around it did. Icelandic locals know the event as Skaftáreldar, “the Skafta fires” or  Lakagígar, “the Laki fissures”. Skafta is the riverbed where lava flow occurred. Mount Laki does not have any proven effects beyond Iceland, however it is hypothesized that it contributed to acid rains and unusual summer temperatures in Europe. In Iceland, many locals associate it with Móðuharðindin, the “famine of the mist”, a famine event caused by the Laki eruption. Around a fifth of Iceland’s population died in the events following Laki, and 75% of Iceland’s livestock died as well.";

export default defineEvent({
  id: "laki-1783",
  name: "Laki (Lakagígar)",
  shortName: "Laki",
  year: 1783,
  startDate: "1783-06-08",
  endDate: "1784-02-07",
  dateLabel: "June 1783 – February 1784",
  chartWindow: [1783.4, 1785],
  location: {
    name: "Lakagígar fissure, southern Iceland",
    country: "Iceland",
    latitude: 64.07,
    longitude: -18.24,
  },
  mapZoom: 4,
  summary: OVERVIEW,
  summaryStatus: "draft",
  overview: {
    description: OVERVIEW,
    sourceIds: ["thordarson-self-1993", "kleemann-2023", "thordarson-self-2003"],
    status: "draft",
  },
  mapLayers: [],
  regionalImpacts: [
    // Empty markers — students add the blurb (summary) and sourceIds.
    emptyImpact("laki-southern-iceland", "laki-1783", "Southern Iceland", 63.85, -18.9),
    emptyImpact("laki-egypt", "laki-1783", "Egypt", 30.04, 31.24), // Cairo, on the Nile
    emptyImpact("laki-england", "laki-1783", "England", 52.5, -1.5),
  ],
  sourceIds: ["thordarson-self-1993", "thordarson-self-2003", "kleemann-2023"],
});
