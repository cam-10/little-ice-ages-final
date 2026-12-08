/** General settings for the Climate Explorer page. */
const explorerSettings = {
  /**
   * Eruption selected when the explorer first opens (an event id), or null to
   * open on the overview of all volcanoes.
   */
  defaultEventId: null as string | null,

  /** Full time range of the timeline and charts, in years (covers 1257–1815 with padding). */
  timeRange: [1200, 1850] as [number, number],

  /** Smallest range (years) the charts can be zoomed to. */
  minZoomSpan: 10,


  /**
   * Basemap. The map uses the Equal Earth projection (EPSG:8857), so the
   * basemap is drawn from vector data rather than Esri's Web Mercator tiles.
   * The countries layer is a public Esri feature service (no key needed).
   */
  basemap: {
    countriesUrl: "https://services.arcgis.com/P3ePLMYs2RVChkJx/arcgis/rest/services/World_Countries_(Generalized)/FeatureServer/0",
    countryNameField: "COUNTRY",
    // These colours are shared with the globe on the homepage.
    oceanColor: "#b3cde4", // soft blue, from the same family as the site's sky blue
    landColor: "#a9c2a9", // sage green
    borderColor: "#5f6b63", // country borders
    borderWidth: 0.8,
    graticuleColor: "#cadcec",
    labelColor: "#3f4d3c",
  },
};

export default explorerSettings;
