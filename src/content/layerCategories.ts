import type { LayerCategoryInfo } from "../types/site";

/** The map's two content categories. Both are always shown (there are no toggles). */
const layerCategories: LayerCategoryInfo[] = [
  {
    id: "volcanic",
    label: "Volcanic activity",
    description:
      "Volcano markers. With no eruption selected, every volcano in the exhibit is shown; selecting one shows only that volcano, plus any event-specific maps such as ash fall.",
    color: "#c4673e",
    drawOrder: 2,
  },
  {
    id: "social",
    label: "Social impacts",
    description:
      "Blue dots mark places with a written regional-impact blurb for the selected eruption — click one to read it. A dot means the group discusses that place, not that the eruption is proven to have caused every event there.",
    color: "#3e6f9e",
    drawOrder: 1,
  },
];

export default layerCategories;
