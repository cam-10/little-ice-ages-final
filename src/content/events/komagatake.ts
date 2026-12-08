import { defineEvent, writtenImpact } from "../define";
import { EUROPE, EUROPE_SOURCES, JOINT_OVERVIEW, JOINT_OVERVIEW_SOURCES, MING_CHINA, MING_CHINA_SOURCES } from "./_parker-komagatake";

/**
 * EVENT — Hokkaido-Komagatake, 1640 (Hokkaido, Japan).
 * Shares its overview and two regional blurbs with Mount Parker (1641) —
 * see ./_parker-komagatake.ts.
 */
export default defineEvent({
  id: "komagatake-1640",
  name: "Komagatake (Hokkaido-Komagatake)",
  shortName: "Komagatake",
  year: 1640,
  dateLabel: "1640",
  chartWindow: [1640.5, 1643],
  location: {
    name: "Southern Hokkaido, Japan",
    country: "Japan",
    latitude: 42.06,
    longitude: 140.68,
  },
  mapZoom: 4,
  summary: JOINT_OVERVIEW,
  summaryStatus: "draft",
  overview: { description: JOINT_OVERVIEW, sourceIds: JOINT_OVERVIEW_SOURCES, status: "draft" },
  regionalImpacts: [
    writtenImpact(
      "komagatake-hokkaido",
      "Hokkaido/Uchiura Bay (Komagatake eruption site)",
      42.9,
      141.4,
      "The 1640 eruption of Komagatake played a big effect on Hokkaido and Japan. The eruption intensified an already existing agricultural crisis. The collapse of the volcano led to a tsunami in Uchiura Bay that killed a minimum of 700 people, with ash accumulating up to 2 meters near the volcano. The atmospheric conditions were poor and records say that “the day became dark like nighttime with little sunshine” (Stoffel et al., 2022). The eruption led to a more drastic effect as the atmosphere made it harder to grow crops. This happened during the Kan’ei Great Famine from 1640-1643. Farmers abandoned agricultural land as food shortages intensified. The famine took over 100,000 lives through starvation and disease. The vulnerability of this famine could be tied to rapid urbanization and a growing dependence on agricultural production. In response to this, government authorities restricted alcohol and tobacco cultivation to focus on food production. Although the eruption did not directly cause the Kan’ei Great Famine, it demonstrates how natural disasters can amplify the existing issues.",
      ["stoffel-2022"],
    ),
    writtenImpact("komagatake-ming-china", "Ming China", 37.0, 116.0, MING_CHINA, MING_CHINA_SOURCES),
    writtenImpact("komagatake-europe", "Europe (France, Germany, Ireland, Central Europe)", 49.5, 7.0, EUROPE, EUROPE_SOURCES),
  ],
  mapLayers: [],
  sourceIds: ["stoffel-2022", ...MING_CHINA_SOURCES, ...EUROPE_SOURCES, ...JOINT_OVERVIEW_SOURCES].filter((id, i, all) => all.indexOf(id) === i),
});
