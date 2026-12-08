import { defineEvent, writtenImpact } from "../define";

/**
 * EVENT — Laki, 1783.
 * Overview written by the group (LIA Final Project Planning Doc).
 * Regional blurbs written by the group.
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
    // Regional-impact dots: id, place name, latitude, longitude, blurb, sources.
    writtenImpact("laki-southern-iceland", "Southern Iceland", 63.85, -18.9, "In Iceland, where the Laki eruption took place, the most notable environmental impacts originated from the fluorine gases and sulfate released by the volcano along with volcanic ash that poisoned fields and waters, decimating fish and livestock, and damaging vegetation (Kleemann 2023, 1–2; Wieners 2020, 1, 5). This in turn caused the famine of the mist, called Móðuharðindin by the locals, which led to one-fifth of the population dying – population declined from 48,925 during 1783 to 38,368 by 1786 (Kleemann 2023, 2; Wieners 2020, 2). In addition to this, many also died from various unspecified contagious diseases, called “landfarsótt” (Wieners 2020, 2). To add fuel to the fire, the Iceland-Danish system’s political disorganization led to relief efforts largely failing: Iceland was a Danish dependency, and Danish officials were willing in principle to help; however, local Iceland officials requested relief late and Danish officials refused to act on incomplete reports, leading to many dying by the time aid arrived (Wieners 2020, 1, 6, 10). Danish officials also underestimated the extent of the severity of the famine itself, demanding surveys prior to any spending, delaying aid by a year or more (Wieners 2020, 7, 10). Even after the arrival of aid, such as with the arrival of 440,000 kg of flour in the summer of 1784, it couldn’t reach many who needed it as dead horses prevented the food from being carried inland and aid was sold or loaned to individuals rather than being given freely to all (Wieners 2020, 1, 7-8).", ["kleemann-2023"]),
    writtenImpact("laki-england", "England", 52.5, -1.5, "The volcanic fog reached England around the 21st of June 1783 (Grattan et al. 2005, 645). Acid from the volcano damaged vegetation in eastern England and killed fish in Scotland (Grattan and Pyatt 1994). In general across England, volcanic haze damaged plants but didn’t actually cause harvest failure (Wieners and Hálfdanarson 2024, sect. 2.2, 6.2). In eastern Scotland, the three winters following the Laki eruption ran colder than the decadal average (Dawson, Kirkbride, and Cole 2021). The changes also led to two mortality crises, one occurring from August to September 1783 and the other in January to February of 1784, totalling roughly 20,000 extra deaths (Witham and Oppenheimer 2004). However, it should be noted that the mortality may have also been correlated with the severely hot summers in July of 1794, which possibly caused disease to spread weeks after the season (Wieners and Hálfdanarson 2024, sect. 6.2).", ["grattan-2005", "wieners-halfdanarson-2024", "dawson-2021", "witham-oppenheimer-2004"]),
    writtenImpact("laki-france", "France", 48.86, 2.35, "In France, the effects of the eruption began around the 14th of June 1783, with volcanic fog appearing in Paris on the 18th of June (Grattan et al. 2005, 645). The curé of Landelles wrote that the fogs were followed by storms and sickness that sent a third of the men in several parishes to their graves (Grattan et al. 2005, 647). Deaths were 32% above average from June to September of 1783 (Balkanski et al. 2018, cited in Wienersand Hálfdanarson 2024, sect. 6.1–6.2) , with burials running over 25%  above average from August 1783 to May 1784 (Grattan et al. 2005, 647–48). However, there was no significant difference with the number of deaths between the poor and the wealthy, which suggested the causes to be of pollution or heat rather than hunger (Balkanski et al. 2018, cited in Wienersand Hálfdanarson 2024, sect. 6.1–6.2). On a more positive note, the residents of Saint-Quentin claimed that the fog shielded them from the unbearable heat during that season (Grattan et al. 2005, 645). In addition, it was in France that individuals outside Iceland first linked the fog to an Icelandic volcano: naturalist Mourgue de Montredon correctly presented his discovery at a lecture on the 7th of August 1783 (Grattan et al. 2005, 644). Naturalists, weather-observing networks, and new instruments made 1783 one of the most well-documented years of the era (Kleemann 2023, 3–4, 24); so much so that Louis-Sébastien Mercier called 1783 \"a year of wonders.\" (Kleemann 2023, 1).", ["grattan-2005", "wieners-halfdanarson-2024", "kleemann-2023"]), // Paris
    writtenImpact("laki-egypt", "Egypt", 30.04, 31.24, "In the broader Northern Hemisphere, climate models suggested that land cooled 1-3 degrees celsius in the summer of 1783, which may be the cause of low Nile flow in Egypt due to weakened African and Indian monsoons reducing Sahel rainfall (Oman et al. 2006, 1, 3). Volney, an eyewitness, claims that famine in Cairo, Egypt’s capital, from late November killed nearly as many as the plague, with one-sixth of Egypt’s population reported as being dead or out of the country by January 1785 (Volney 1788, cited in Oman et al. 2006, 1). However, it should be noted that the Nile was already low prior to the Laki eruption: 1782-1784 were the three lowest years for the Nile in the surrounding 50 years (Oman et al. 2006, 3).", ["oman-2006", "volney-1788"]), // Cairo, on the Nile
  ],
  sourceIds: ["thordarson-self-1993", "thordarson-self-2003", "kleemann-2023", "grattan-2005", "wieners-halfdanarson-2024", "dawson-2021", "witham-oppenheimer-2004", "oman-2006", "volney-1788"],
});
