import { defineEvent, writtenImpact } from "../define";

/**
 * EVENT — Huaynaputina, 1600 (Peru).
 * Overview and regional blurbs written by the group (LIA Final Project Planning Doc).
 */
const OVERVIEW = "The eruption of Huaynaputina, located in southern Peru, stands out as one of the most violent in the past 2000 years, injecting 26-56 Tg S into the stratosphere (according to petrological reports) and generating a VEI of 6 (Costa et al., 2003; White et al., 2022).  Its eruption resulted in 300,000km of ash coverage, and devastated much of southern Peru’s infrastructure, particularly in major cities such as Arequipa (de Silva & Zielinski, 1998). It has also been linked to a slowdown of the North Atlantic subpolar geyser which produced an increase in North Atlantic ice coverage, further reducing summer temperatures in the following years, some of the coldest of the past half millennium (White et al., 2022). Huaynaputina’s eruption has also been connected to frost-based crop failure in Asia and Eastern Europe (Fei et al., 2016; Rusakov et al., 2022). In both locations this cooling caused widespread famine.";

export default defineEvent({
  id: "huaynaputina-1600",
  name: "Huaynaputina",
  shortName: "Huaynaputina",
  year: 1600,
  startDate: "1600-02-19",
  dateLabel: "February 1600",
  chartWindow: [1600.13, 1603],
  location: {
    name: "Moquegua Region, southern Peru",
    country: "Peru",
    latitude: -16.61,
    longitude: -70.85,
  },
  mapZoom: 4,
  summary: OVERVIEW,
  summaryStatus: "draft",
  overview: {
    description: OVERVIEW,
    sourceIds: ["costa-2003", "white-2022", "de-silva-zielinski-1998", "fei-2016", "rusakov-2022"],
    status: "draft",
  },
  regionalImpacts: [
    writtenImpact("huaynaputina-china", "China", 33.0, 113.0, "Following the eruption of Huaynaputina in 1600, China experienced a summer of extreme cold in the year 1601. This extremely cold summer was followed by abnormally hot autumn conditions. In 1601, Shanghai and the rest of southern China experienced extreme rainfall in combination with the cold, and these extreme conditions led to floods that destroyed crops. Similarly in Northern China, the extreme cold led to an early onset of frost during the summer and autumn of 1601, which destroyed crops during the growing season and led to food shortages. In the Linxian county of the Shanxi province, people dealt with the famine by consuming tree bark and grass roots. Throughout China, the weather changes and food shortages eventually culminated in the outbreak of epidemics and a significant death toll (Fei et al., 2016).", ["fei-2016"]),
    writtenImpact("huaynaputina-korea", "Korea", 37.57, 126.98, "In parts of Korea, the massive eruption of Huaynaputina resulted in extremely cold temperatures, as seen in China. The winds were reported to be persistently cold, and the weather was unusually gloomy and hazy. In the summer months, the intense cold brought snow to the mountains and plain, rendering them white. In 1601, many areas of Korea faced severe droughts in all of its counties from spring to summer. The intense drought dried out the paddy fields and prevented Korean farmers from ploughing them. Throughout Korea, wheat could not flower, rice failed to grow, and seeds did not sprout. Epidemics broke out in autumn. In areas near Seoul, the weather was hot and wet in 1601, and numerous people fell very ill, likely to be linked to the 1600 eruption (Fei et al., 2016).", ["fei-2016"]), // Seoul
    writtenImpact("huaynaputina-russia", "Russia", 55.76, 37.62, "The year after Huaynaputina’s eruption, 1601, marked Russia's Great Famine of 1601-1603. The famine resulted in a change in Russia’s ruling family, as well as widespread death (Rusakov et al., 2022). Huaynaputina’s  eruption has been linked with major cooling in the North Atlantic caused by a slowdown of the North Atlantic subpolar gyre (NASG) (White et al., 2022). Additionally, the fjords of Novaya Zemlya indicate a decrease in sedimentation rates, a sign of decreased glacial meltage and runoff, likely at the hand of cooling caused by the NASG. Documentation from Russia during this period also describes a consistently dark and rainy sky. While a direct line of causality between Huaynaputina’s eruption and the Great Famine of 1601-1603 remains to be found, this mix of natural proxies and archival documentation indicate that Huaynaputina’s climatic forcing in the Northern Atlantic had sway in the drastic cooling that caused one of Russia’s most dramatic famine events (Rusakov et al., 2022).", ["rusakov-2022", "white-2022"]), // Moscow
  ],
  mapLayers: [],
  sourceIds: ["fei-2016", "white-2022", "costa-2003", "de-silva-zielinski-1998", "rusakov-2022"],
});
