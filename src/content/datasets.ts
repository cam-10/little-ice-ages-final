import { defineDatasets } from "./define";

/**
 * THE CLIMATE GRAPHS — one entry per panel, top to bottom, all sharing one
 * time axis. See docs/ADDING_DATASETS.md to add or replace a dataset.
 *
 * Sulfur panel: Sigl & Toohey (2024), eVolv2k version 4 (see the entry).
 * Temperature panels: Mann & Jones (2003) hemispheric temperature reconstructions,
 * NOAA NCEI study 6306. The CSVs were converted from the NOAA data files
 * (columns: year, value = T-anom, smooth = T-anom-smooth).
 */
export default defineDatasets([
  {
    // Sigl & Toohey (2024), eVolv2k version 4 (PANGAEA). The CSV was converted
    // from Sigl-Toohey_2024_eVolv2k_v4.tab: one row per eruption.
    id: "sulfur-injection",
    title: "Volcanic sulfur injection",
    variable: "Volcanic stratospheric sulfur injection (VSSI) per eruption, from ice cores (eVolv2k version 4)",
    units: "Tg S",
    csvUrl: "content/datasets/sulfur-injection-evolv2k-v4.csv",
    yearColumn: "year",
    valueColumn: "value",
    uncertaintyColumn: "sd",
    labelColumn: "location",
    chartType: "events",
    temporalResolution: "irregular",
    geographicScope: "Global (eruptions recorded in Greenland and Antarctic ice cores)",
    classification: "reconstructed",
    isDemo: false,
    sourceIds: ["sigl-toohey-2024-evolv2k-v4", "toohey-sigl-2017"],
    description:
      "Each bar is one volcanic eruption. Its height is the estimated mass of sulfur the eruption put into the stratosphere, worked out from sulfate deposited in ice cores from Greenland and Antarctica. Taller bars mean more sulfur, which forms aerosols that can cool the climate.",
    notes:
      "Sigl & Toohey (2024). 256 eruptions from 500 BCE to 1900 CE. Values in teragrams of sulfur (Tg S) with a 1-sigma uncertainty, shown in the readout. Eruptions not linked to a known volcano are listed as unidentified.",
    color: "#b0703f",
  },
  {
    id: "nh-temperature",
    title: "Northern Hemisphere temperature",
    variable: "Northern Hemisphere mean surface temperature anomaly (multi-proxy reconstruction)",
    units: "°C anomaly",
    csvUrl: "content/datasets/nh-temperature-mann-jones-2003.csv",
    yearColumn: "year",
    valueColumn: "value",
    temporalResolution: "annual",
    geographicScope: "Northern Hemisphere (0–90°N)",
    classification: "reconstructed",
    isDemo: false,
    sourceIds: ["mann-jones-2003", "mann-jones-2003-noaa-data"],
    description:
      "A reconstruction of Northern Hemisphere average surface temperature built from many 'proxy' records (such as tree rings and ice cores), shown as the difference from the 1961–1990 average. Values below zero were cooler than that average.",
    notes:
      "Mann & Jones (2003). Decadally-resolved series given at annual steps (T-anom). The authors give a constant one-standard-error uncertainty of ±0.16 °C. A 40-year smoothed version is also in the CSV ('smooth' column).",
    color: "#4f7fae",
    // Baseline checked against the NOAA data files (mann2003b-nh-noaa.txt and
    // mann2003b-sh-noaa.txt): "anomalies based on 1961-1990 instrumental reference period".
    referenceValue: 0,
    referenceLabel: "1961–1990 average",
  },
  {
    id: "sh-temperature",
    title: "Southern Hemisphere temperature",
    variable: "Southern Hemisphere mean surface temperature anomaly (multi-proxy reconstruction)",
    units: "°C anomaly",
    csvUrl: "content/datasets/sh-temperature-mann-jones-2003.csv",
    yearColumn: "year",
    valueColumn: "value",
    temporalResolution: "annual",
    geographicScope: "Southern Hemisphere (0–90°S)",
    classification: "reconstructed",
    isDemo: false,
    sourceIds: ["mann-jones-2003", "mann-jones-2003-noaa-data"],
    description:
      "A reconstruction of Southern Hemisphere average surface temperature from proxy records, shown as the difference from the 1961–1990 average. The authors note that fewer proxy records exist for the Southern Hemisphere, so this series is less certain.",
    notes:
      "Mann & Jones (2003). Decadally-resolved series given at annual steps (T-anom). The authors give a constant one-standard-error uncertainty of ±0.19 °C. A 40-year smoothed version is also in the CSV ('smooth' column).",
    color: "#6f8f78",
    // Baseline checked against the NOAA data files (mann2003b-nh-noaa.txt and
    // mann2003b-sh-noaa.txt): "anomalies based on 1961-1990 instrumental reference period".
    referenceValue: 0,
    referenceLabel: "1961–1990 average",
  },
]);
