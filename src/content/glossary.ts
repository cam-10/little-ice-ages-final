/**
 * GLOSSARY — terms that become hoverable in the volcano overviews and
 * regional-impact blurbs. Hovering (or tapping / focusing) a term shows its
 * definition.
 *
 * `definition` is the group's own wording, kept exactly as written. Only the
 * in-text citations were changed, to the same APA parenthetical style used in
 * the blurbs. Each cited source is listed on the Sources page (`sourceIds`).
 *
 * `match` lists the words that are highlighted (case does not matter; plurals
 * are listed explicitly). Only the first mention in each blurb is highlighted.
 */
export interface GlossaryTerm {
  id: string;
  term: string;
  match: string[];
  definition: string;
  sourceIds: string[];
}

const glossary: GlossaryTerm[] = [
  {
    id: "vei",
    term: "VEI",
    match: ["VEI", "Volcanic Explosivity Index"],
    definition:
      "The Volcanic Explosivity Index (VEI) is a scale from 0 to 8 that measures the explosivity of a volcanic eruption from non-explosive to mega-colossal (over 1,000km³ of ejected material into stratosphere) (National Park Service, 2022).",
    sourceIds: ["nps-vei-2022"],
  },
  {
    id: "vssi",
    term: "VSSI",
    match: ["VSSI", "volcanic stratospheric sulfur injection", "volcanic stratospheric sulfur injections"],
    definition:
      "Volcanic Stratospheric Sulfur Injection is a measure of the total amount of sulfur that a volcano blasts into the stratosphere during an eruption (Toohey & Sigl, 2019).",
    sourceIds: ["toohey-sigl-2019-evolv2k-v3"],
  },
  {
    id: "pyroclastic-flow",
    term: "Pyroclastic Flow",
    match: ["pyroclastic flow", "pyroclastic flows", "pyroclastic density current", "pyroclastic density currents"],
    definition:
      "Pyroclastic flow, also known as a pyroclastic density current, is a fast moving current of hot volcanic gas, pumice, and other volcanic rock which slides down an erupting volcano. It is often the most deadly part of an initial volcanic eruption (United Nations Office for Disaster Risk Reduction & International Science Council, 2025).",
    sourceIds: ["undrr-isc-2025-pdc"],
  },
  {
    id: "solar-radiation",
    term: "Solar Radiation",
    match: ["solar radiation"],
    definition:
      "Solar radiation is the energy emitted by the sun in the form of electromagnetic waves. Some of these waves include visible light, infrared radiation, and ultraviolet light. There are different types of solar radiation. Diffuse solar radiation is when sunlight passes through the atmosphere and some of it gets absorbed, scattered, and reflected. Direct beam solar radiation is when sunlight reaches Earth’s surface without being diffused. The combination of these is called global solar radiation. Sulfur aerosols can affect the amount of solar radiation that reaches the Earth’s surface (NASA, 2000; UCAR Center for Science Education, n.d.; U.S. Department of Energy, 2026).",
    sourceIds: ["nasa-2000-volcanos-climate", "ucar-types-of-energy", "doe-solar-radiation-basics"],
  },
  {
    id: "sulfur-aerosols",
    term: "Sulfur Aerosols",
    match: [
      "sulfur aerosol",
      "sulfur aerosols",
      "sulphur aerosol",
      "sulphur aerosols",
      "sulfate aerosol",
      "sulfate aerosols",
      "sulphate aerosol",
      "sulphate aerosols",
    ],
    definition:
      "Whenever volcanoes erupt, they launch sulfur dioxide (SO2) gas  into the atmosphere. SO2  gas then oxidizes into sulfuric acid droplets inside the atmosphere, thus creating a sulfuric haze. This haze, if formed in the troposphere, is washed away by rain and creates regional effects, while sulfur aerosols which reach the stratosphere can linger for years and influence global climate (NASA, 2000; NASA Goddard Institute for Space Studies, 2023).",
    sourceIds: ["nasa-2000-volcanos-climate", "nasa-giss-2023-volcanism"],
  },
  {
    id: "backscattering",
    term: "Backscattering",
    match: ["backscattering", "backscatter", "backscattered"],
    definition:
      "Backscattering is the reflection of solar light back into space as it enters Earth’s atmosphere. Increased Backscattering increases the net planetary albedo and therefore reduces the solar energy that reaches Earth’s surface (Robock, 2000).",
    sourceIds: ["robock-2000"],
  },
  {
    id: "caldera",
    term: "Caldera",
    match: ["caldera", "calderas"],
    definition: "A Caldera is a large bowl shaped depression formed when a volcano erupts and collapses (National Geographic Society, 2023).",
    sourceIds: ["natgeo-calderas-2023"],
  },
  {
    id: "ice-cores",
    term: "Ice cores",
    match: ["ice core", "ice cores", "ice-core"],
    definition:
      "Ice cores are cylindrical samples of ice from glaciers and ice sheets that contain information about Earth’s past temperature and other aspects of the environment (British Antarctic Survey, n.d.).",
    sourceIds: ["bas-ice-cores-briefing"],
  },
  {
    id: "dendrochronology",
    term: "Dendrochronology",
    match: ["dendrochronology", "dendrochronological"],
    definition:
      "Dendrochronology is the scientific dating of trees based on counting the number of tree ring growths in the tree’s core. A tree produces a ring roughly every year, and the width of that ring reflects the conditions the tree was in during that year, with thinner rings reflecting higher stress on the tree. By using dendrochronology, dendroclimatologists have been able to piece together former climate anomalies (National Ocean Service, n.d.).",
    sourceIds: ["noaa-nos-tree-ring-detective"],
  },
];

export default glossary;
