import { defineEvent, writtenImpact } from "../define";
import { EUROPE, EUROPE_SOURCES, JOINT_OVERVIEW, JOINT_OVERVIEW_SOURCES, MING_CHINA, MING_CHINA_SOURCES } from "./_parker-komagatake";

/**
 * EVENT — Mount Parker (Mélébingóy), 1641 (Mindanao, Philippines).
 * Shares its overview and two regional blurbs with Komagatake (1640) —
 * see ./_parker-komagatake.ts.
 * Location and dates: Global Volcanism Program, Mélébingóy (271011):
 * eruption 26 Dec 1640 (± 5 days) – 4 Jan 1641.
 */
export default defineEvent({
  id: "parker-1641",
  name: "Mount Parker (Mélébingóy)",
  shortName: "Parker",
  year: 1641,
  startDate: "1640-12-26",
  endDate: "1641-01-04",
  dateLabel: "December 1640 – January 1641",
  chartWindow: [1641, 1644],
  location: {
    name: "Mindanao, Philippines",
    country: "Philippines",
    latitude: 6.113,
    longitude: 124.892,
  },
  mapZoom: 4,
  summary: JOINT_OVERVIEW,
  summaryStatus: "draft",
  overview: { description: JOINT_OVERVIEW, sourceIds: JOINT_OVERVIEW_SOURCES, status: "draft" },
  regionalImpacts: [
    writtenImpact("parker-mindanao", "Mindanao (Mt. Parker eruption site)", 8.0, 125.3, "After the eruption, Mindanao experienced volcanic mudflows and formed a 2.9-kilometer-wide caldera. The accumulation of volcanic ash in the atmosphere led to daytime darkness. This unusual event led to a widespread fear among European observers. Sailors believed it to be the “Judgment Day” taking it as a sign of a biblical apocalypse (Stoffel et al., 2022). On the other hand, Spanish observers mistook the volcanic explosions for Dutch artillery fire, highlighting the pre-existing tensions that have occurred. The two differing views illustrate how religion and political circumstances shaped the views of natural disasters. Meanwhile, local indigenous communities like the B’laan helped preserve the memory of the eruptions through oral storytelling. Researchers used the stories and radiocarbon dating to identify Mount Parker as the source of the eruption. The preservation of these accounts highlights the importance of historical knowledge and proxies in reconstructing historical events.", ["stoffel-2022"]),
    writtenImpact("parker-ming-china", "Ming China", 37.0, 116.0, MING_CHINA, MING_CHINA_SOURCES),
    writtenImpact("parker-europe", "Europe (France, Germany, Ireland, Central Europe)", 49.5, 7.0, EUROPE, EUROPE_SOURCES),
  ],
  mapLayers: [],
  sourceIds: ["stoffel-2022", ...MING_CHINA_SOURCES, ...EUROPE_SOURCES, "gvp-melebingoy", ...JOINT_OVERVIEW_SOURCES].filter((id, i, all) => all.indexOf(id) === i),
});
