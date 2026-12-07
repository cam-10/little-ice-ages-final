import { defineEvent, writtenImpact } from "../define";

/**
 * EVENT — Mount Tambora, 1815.
 * Overview and regional blurbs written by the group (LIA Final Project Planning Doc).
 * The ash-fall shape is an illustrative example of an event-specific map layer.
 */
const OVERVIEW = "Occurring between April 10th to the 11th of 1815 on the Subawa Island of Indonesia, the eruption of Mount Tambora serves as the largest documented explosive volcanic eruption in recorded history, with a Volcanic Explositivity Index of 7 (Global Volcanism Program, 2026) and Volcanic Stratospheric Sulfur Injection of approximately 28.1 Tg of sulfur (Toohey & Sigl, 2017). Through the release of approximately 53-58 Tg of sulfur dioxide, Tambora contributed to the large scale formation of stratospheric sulfate aerosols that scatter incoming solar radiation (Self et al., 2004), and as a result, annual surface temperatures decreased by approximately 0.4–0.8°C, across the Northern Hemisphere contributing to the cultural phenomenon known as the 1816 “Year Without a Summer” (Raible et al., 2016). Due to the widespread, uneven cooling of land and ocean surfaces, the eruption of Tambora, in tandem with reduced solar activity due to the Dalton Minimum,  disrupted atmospheric circulation and monsoon systems (Raible et al., 2016). As a result, settlements in Indonesia and parts of Asia faced severe destruction of agricultural lands and volcanic-activity driven spread of famine and disease due to food shortages (Raible et al., 2016). Concurrently, Europe and North America experienced excessive rainfall and summer frosts in the time following Tambora’s eruption, leading to rising food prices, social unrest, migration, and famine; a reality that then inspired Mary Shelley’s writing of Frankenstein (Raible et al., 2016).";

export default defineEvent({
  id: "tambora-1815",
  name: "Mount Tambora",
  shortName: "Tambora",
  year: 1815,
  startDate: "1815-04-05",
  endDate: "1815-04-17",
  dateLabel: "April 1815",
  chartWindow: [1815.25, 1818],
  location: {
    name: "Sumbawa, Indonesia",
    country: "Indonesia",
    latitude: -8.25,
    longitude: 118.0,
  },
  mapZoom: 3,
  summary: OVERVIEW,
  summaryStatus: "draft",
  overview: {
    description: OVERVIEW,
    sourceIds: ["gvp-tambora", "toohey-sigl-2017", "self-2004", "raible-2016"],
    status: "draft",
  },
  mapLayers: [
    {
      id: "tambora-ashfall-demo",
      category: "volcanic",
      title: "Ash-fall zone (illustrative shape)",
      description: "Demonstration polygon used to test event-specific volcanic layers. Not derived from data.",
      source: {
        type: "geojson",
        url: "content/events/tambora/maps/ashfall-zone-demo.geojson",
        style: { kind: "fill", color: "#d1572b", fillOpacity: 0.25, outlineColor: "#e8845e", width: 1, dashed: true },
      },
      opacity: 0.9,
      variable: { kind: "ash-fall", label: "Ash fall (placeholder)" },
      classification: "illustrative",
      legend: {
        items: [{ label: "Illustrative zone", color: "#d1572b", symbol: "fill" }],
        note: "Demonstration graphic only.",
      },
      sourceIds: [],
    },
  ],
  regionalImpacts: [
    writtenImpact("tambora-indonesia", "Indonesia", -8.46, 118.73, "As the home country of Tambora, Indonesia faced the most immediate and devastating effects from the eruption. The island of  Sumbawa and the greater Sanggar peninsula experienced pyroclastic flows, ashfall, and tsunamis which devastated human settlements and agricultural land. Entire villages were buried beneath the pumice and ash expelled from Tambora’s core. Months after the initial eruption, dust hung in the atmosphere, blocking the sun, and fluorine rich-ash contaminated the drinking water. An estimated 10,000 people were killed directly from the volcanic eruption, with the majority of the estimated 71,000 total deaths stemming from subsequent famine and disease. The kingdoms of Tambora and Pekat were destroyed, and the local languages and cultural traditions were lost, both from the direct human life loss and cultural assimilation from survivors who fled to other islands. A once vibrant cultural and industrial hub where sandalwood was harvested to shipbuilders traversing the Dutch East Indies’ seas was destroyed in a matter of days (Wood, 2015).", ["wood-2015"]),
    writtenImpact("tambora-europe", "Europe", 48.0, 8.5, "For western and central Europe, 1816 was characterized by abnormally cold and wet weather. The Icelandic low, a low pressure zone in the atmosphere, had shifted several degrees south, bringing storms that normally wouldn’t fall over central Europe onto main areas of settlement. The persistent rainfall and low temperatures damaged grain and subsistence crop harvests, particularly rye, wheat, oats, and potatoes. These impaired harvests and food shortages contributed to rising prices, famine, and overall social unrest. 1817 was Germany’s “Das Bettlerjahr”, or the “Year of the Beggar”, with starvation, poverty, and displacement so severe that it was ingrained into the culture. The unusually cold and stormy weather impacted the literary gathering at Lake Geneva where Mary Shelley was staying, and inspired her to write the first ever science fiction novel, “Frankenstein”.", []),
    writtenImpact("tambora-ireland", "Ireland", 53.3, -7.9, "The year of 1816 was devastating for Ireland. At the time, there were intense tensions between Britain and Ireland, having been incorporated into the United Kingdom in 1801 despite severe religious opposition. Ireland was left poor, disenfranchised, exploited, and ignored by their British rulers. The Tambora years caused an unusually cold and wet summer, with westerly storms and arctic sea ice leading to 31 inches of rainfall over 142 days. The storm-rich, low pressure system that sat right over Ireland during their crop growing season allowed typhus to run rampant and famine to ensue. As the typhus-bearing lice spread due to cramped living quarters, British landlords kicked out Irish renters, leaving them without shelter and the homes abandoned. The British government ignored the Irish peoples’ struggle and used the typhus-outbreak as justification for their oppression. William Carelton, an Irish writer, cited returning home in 1847 and seeing the 80 or so, decades-old empty houses as inspiration for his book,“The Black Prophet”, which criticized the British Prime Minister and the poor treatment of the Irish people.", []),
    writtenImpact("tambora-north-america", "North America", 43.9, -72.4, "Tambora’s volcanic effects in North America were concentrated mostly in the Northeast of the United States, especially New England, during the summer of 1816 (Raible et al., 2016). The volcanic forcing from Tambora created an unusually cold summer,  late spring and summer frosts (Wood, 2015),  and even snow was recorded in parts of New England in July (NOAA NESDIS, 2020). Similarly, Tambora’s eruption of sulfur aerosols into the stratosphere created backscattering of sunlight which subsequently limited solar exposure and the hydrological cycle, spreading drought conditions across the northern states (Raible et al., 2016). These conditions contributed to the damaging of agricultural production and social unrest in the surrounding areas (NOAA NESDIS, 2020). Although migration had many causes, agricultural difficulties such as crop failure, increasing food prices, limited crop production, and economic insecurity among farming households has been supposed to have contributed to westward expansion (*The Eruption of Mount Tambora (1815-1818)*, 2023).", [
      "raible-2016",
      "wood-2015",
      "noaa-nesdis-2020",
      "smith-climatelit-tambora-2023",
    ]),
    writtenImpact("tambora-asia", "Asia", 25.0, 101.7, "Across Asia, Tambora’s effects set in as the eruption created the overall volcanic cooling of the region’s climate, atmospheric circulation, and fluctuations in monsoon behavior (Raible et al., 2016). The atmospheric sulfur concentrations brought cold weather to the region and slowed the development of the Indian monsoon -which controls many of the region’s weather patterns - and contributed to the onset of flooding (Wood, 2015). Compounded with the low solar activity, flooding, and cold weather, the region’s agriculture was severely disrupted to the point of harvest failures and famine in many parts of the region (Raible et al., 2016). The Yunnan Province, especially suffered from harvest failure and famine which contributed to a large upsurgence of social unrest (*The Eruption of Mount Tambora (1815-1818)*, 2023). The people of Yunnan combatted this agricultural and social distress through the growth of the resilient crop, opium, which led to Yunnan becoming a worldly hotspot for opium production (*The Eruption of Mount Tambora (1815-1818)*, 2023). On the other hand, the bay of Bengal's famine created the perfect conditions for cholera to breed among the civilization (*The Eruption of Mount Tambora (1815-1818)*, 2023). The cholera epidemic has been linked to the Indian monsoon’s variability and post eruption environmental conditions, yet the relationship remains debated (*The Eruption of Mount Tambora (1815-1818)*, 2023).", ["raible-2016", "wood-2015", "smith-climatelit-tambora-2023"]),
    writtenImpact("tambora-arctic", "Arctic", 74.5, -95.0, "Following the eruption in 1815, Tambora’s cooling climate effects quickly reached the Arctic through the disruption of ocean and atmospheric circulation mechanisms (Raible et al., 2016). As a result of Tambora bringing drought to North America, the amount of freshwater input into the Atlantic Ocean was limited (*The Eruption of Mount Tambora (1815-1818)*, 2023). This disruption of freshwater input into the Atlantic created an influx of the ocean water’s salinity and density, which disrupted the thermohaline circulation and therefore other ocean currents (*The Eruption of Mount Tambora (1815-1818)*, 2023). Due to the unusual ocean currents, this resulted in a brief warmer atlantic ocean and colder arctic ocean - which eventually led to the refreezing of sea ice in 1818 (*The Eruption of Mount Tambora (1815-1818)*, 2023). The disruption of ocean and atmospheric currents caused arctic sea ice to break apart - briefly opening a passageway for sailors looking for the Northwest passage where they reported clear arctic waters (*The Eruption of Mount Tambora (1815-1818)*, 2023). However, in 1818 the sea ice refroze, blocking the supposed passageway and limiting the sailor's expeditions (*The Eruption of Mount Tambora (1815-1818)*, 2023).", ["raible-2016", "smith-climatelit-tambora-2023"]),
  ],
  // Every source the group listed for Tambora.
  sourceIds: [
    "gvp-tambora",
    "toohey-sigl-2017",
    "self-2004",
    "raible-2016",
    "wood-2015",
    "noaa-nesdis-2020",
    "smith-climatelit-tambora-2023",
  ],
});
