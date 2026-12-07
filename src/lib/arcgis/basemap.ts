// Light vector basemap drawn in the Equal Earth projection: an ocean-coloured
// globe, a faint graticule and country shapes with small labels (downloaded
// once from an Esri service, then held in the browser). (Esri's
// ready-made basemap tiles only exist in Web Mercator, so they cannot be used
// in an Equal Earth map.)
import Basemap from "@arcgis/core/Basemap.js";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import Graphic from "@arcgis/core/Graphic.js";
import SimpleRenderer from "@arcgis/core/renderers/SimpleRenderer.js";
import SimpleFillSymbol from "@arcgis/core/symbols/SimpleFillSymbol.js";
import SimpleLineSymbol from "@arcgis/core/symbols/SimpleLineSymbol.js";
import TextSymbol from "@arcgis/core/symbols/TextSymbol.js";
import LabelClass from "@arcgis/core/layers/support/LabelClass.js";
import Query from "@arcgis/core/rest/support/Query.js";
import { globeOutline, graticule, MAP_FONT, VIEW_SR, WGS84 } from "./projection";

export interface BasemapSettings {
  /** ArcGIS feature layer of world countries (polygons). */
  countriesUrl: string;
  /** Field holding the country name, used for labels. */
  countryNameField: string;
  oceanColor: string;
  landColor: string;
  /** Colour and width (points) of the lines between countries. */
  borderColor: string;
  borderWidth: number;
  graticuleColor: string;
  labelColor: string;
}

function clientLayer(id: string, title: string, geometryType: "polygon" | "polyline", graphics: Graphic[], renderer: SimpleRenderer) {
  return new FeatureLayer({
    id,
    title,
    source: graphics,
    objectIdField: "ObjectID",
    fields: [{ name: "ObjectID", type: "oid" }],
    geometryType,
    spatialReference: WGS84,
    renderer,
    popupEnabled: false,
    legendEnabled: false,
  });
}

/**
 * Country outlines are simplified to about 1 km (0.01°) and three decimals:
 * plenty for a world map, and small enough to download in one request.
 */
const COUNTRY_SIMPLIFY_DEGREES = 0.01;

export function createEqualEarthBasemap(s: BasemapSettings): { basemap: Basemap; loadCountries: () => Promise<FeatureLayer> } {
  const ocean = clientLayer(
    "basemap-ocean",
    "Ocean",
    "polygon",
    [new Graphic({ geometry: globeOutline(), attributes: { ObjectID: 1 } })],
    new SimpleRenderer({ symbol: new SimpleFillSymbol({ color: s.oceanColor, outline: new SimpleLineSymbol({ color: "#bfc4ca", width: 0.8 }) }) }),
  );
  const grid = clientLayer(
    "basemap-graticule",
    "Graticule",
    "polyline",
    graticule(30).map((g, i) => new Graphic({ geometry: g, attributes: { ObjectID: i + 1 } })),
    new SimpleRenderer({ symbol: new SimpleLineSymbol({ color: s.graticuleColor, width: 0.6 }) }),
  );
  const basemap = new Basemap({ baseLayers: [ocean, grid], title: "Equal Earth (light)", spatialReference: VIEW_SR });

  /**
   * Downloads every country once and adds them to the basemap as a layer held
   * in the browser. Streaming them from the service instead fetched new pieces
   * for every area the visitor panned to, so land took seconds to reappear
   * after moving away from a selected volcano.
   */
  async function loadCountries(): Promise<FeatureLayer> {
    const service = new FeatureLayer({ url: s.countriesUrl });
    try {
      const { features } = await service.queryFeatures(
        new Query({
          where: "1=1",
          outFields: [s.countryNameField],
          returnGeometry: true,
          outSpatialReference: WGS84,
          maxAllowableOffset: COUNTRY_SIMPLIFY_DEGREES,
          geometryPrecision: 3,
        }),
      );
      const source = features.map(
        (f, i) => new Graphic({ geometry: f.geometry, attributes: { ObjectID: i + 1, [s.countryNameField]: f.attributes?.[s.countryNameField] ?? "" } }),
      );
      const countries = new FeatureLayer({
        id: "basemap-countries",
        title: "Countries",
        source,
        objectIdField: "ObjectID",
        fields: [
          { name: "ObjectID", type: "oid" },
          { name: s.countryNameField, type: "string" },
        ],
        geometryType: "polygon",
        spatialReference: WGS84,
        outFields: [s.countryNameField],
        popupEnabled: false,
        legendEnabled: false,
        renderer: new SimpleRenderer({
          symbol: new SimpleFillSymbol({ color: s.landColor, outline: new SimpleLineSymbol({ color: s.borderColor, width: s.borderWidth }) }),
        }),
        labelsVisible: true,
        labelingInfo: [
          new LabelClass({
            labelExpressionInfo: { expression: `$feature.${s.countryNameField}` },
            labelPlacement: "always-horizontal",
            minScale: 60_000_000, // only when zoomed in a little
            symbol: new TextSymbol({ color: s.labelColor, haloColor: s.landColor, haloSize: 1, font: { size: 9, family: MAP_FONT } }),
          }),
        ],
      });
      basemap.baseLayers.add(countries); // above the ocean and graticule
      return countries;
    } finally {
      service.destroy();
    }
  }

  return { basemap, loadCountries };
}
