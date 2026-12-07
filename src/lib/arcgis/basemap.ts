// Light vector basemap drawn in the Equal Earth projection: an ocean-coloured
// globe, a faint graticule and country shapes with small labels. (Esri's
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

export function createEqualEarthBasemap(s: BasemapSettings): { basemap: Basemap; countries: FeatureLayer } {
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
  const countries = new FeatureLayer({
    id: "basemap-countries",
    title: "Countries",
    url: s.countriesUrl,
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
  const basemap = new Basemap({ baseLayers: [ocean, grid, countries], title: "Equal Earth (light)", spatialReference: VIEW_SR });
  return { basemap, countries };
}
