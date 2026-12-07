# Adding the chart datasets

The explorer shows two stacked charts that share one time axis:

1. Northern Hemisphere temperature — `nh-temperature-mann-jones-2003.csv`
2. Southern Hemisphere temperature — `sh-temperature-mann-jones-2003.csv`

Both are the **Mann & Jones (2003)** multi-proxy reconstructions from NOAA NCEI (study 6306):
annual values for 200–1980 CE, as °C anomalies relative to 1961–1990. The CSVs were converted
from the NOAA data files; the `value` column is `T-anom` and the `smooth` column is the
40-year smoothed `T-anom-smooth`, which is not plotted.

Each chart = **one CSV file** in `public/content/datasets/` + **one entry** in
`src/content/datasets.ts`. To add another graph (for example volcanic forcing), add a CSV
and a third entry; to remove one, delete its entry.

---

## CSV format

Plain comma-separated text with a header row. Minimum two columns: a time column and a value column.

```csv
year,value
1810,-0.12
1811,-0.08
1812,
1813,-0.31
```

Optional uncertainty columns (drawn as a shaded band):

```csv
year,value,lower,upper
1815,-0.42,-0.61,-0.23
```

Lines starting with `#` are ignored, so you can keep a note at the top:

```csv
# Source: <dataset name>, downloaded 2026-11-02. Values are anomalies vs 1961–1990.
year,value
```

### Accepted time formats

| In the file | Meaning |
| --- | --- |
| `1815` | year 1815 (plotted at 1815.0) |
| `1815.5` | decimal year (mid-1815) |
| `1815-04` | April 1815 (plotted mid-month) — put it in a column named in `dateColumn` |
| `1815-04-10` | 10 April 1815 |

Monthly, annual and irregular sampling are all fine, and each file can cover a different
range of years. Files do **not** need the same number of rows.

### Missing values

Leave the cell **empty**, or write `NA`, `N/A`, `NaN`, `null` or `-`. Missing values are drawn
as a **gap** in the line and shown as "missing value" when hovering — never as zero. If your
dataset uses a code such as `-999`, add `missingValueMarkers: ["", "NA", "-999"]` to its entry.

A gap with no rows at all (e.g. no data before 1850) also breaks the line.

---

## Dataset entry (`src/content/datasets.ts`)

```ts
{
  id: "nh-temperature",
  title: "Northern Hemisphere temperature",           // chart title
  variable: "Extratropical land summer temperature anomaly",
  units: "°C anomaly (vs 1961–1990)",                 // shown next to the title
  csvUrl: "content/datasets/northern-temperature.csv",
  yearColumn: "year",          // OR dateColumn: "date"
  valueColumn: "value",
  lowerColumn: "lower",        // optional
  upperColumn: "upper",        // optional
  temporalResolution: "annual", // monthly | seasonal | annual | decadal | irregular
  geographicScope: "Northern Hemisphere extratropics (40–90°N), land",
  classification: "reconstructed", // observational | reconstructed | modeled | illustrative
  isDemo: false,               // ← set to false for real data
  sourceIds: ["dataset-reference-id"],
  description: "Plain-language explanation shown by the ⓘ button.",
  notes: "Optional extra caveats.",
  color: "#4f7fae",            // line colour (keep it muted)
  referenceValue: 0,           // optional dashed line (e.g. 0 for anomalies)
  yDomain: [-1.5, 0.5],        // optional fixed y-axis range
}
```

Units and metadata matter: write exactly what the numbers are (e.g. *"W/m²"*, *"Sunspot
number (SILSO v2)"*, *"°C anomaly vs 1961–1990"*).

## Replacing the demo data — step by step

1. Save the real CSV in `public/content/datasets/` (you can overwrite the demo file or use a new name).
2. Update the matching entry in `src/content/datasets.ts`: `csvUrl`, column names,
   `variable`, `units`, `temporalResolution`, `geographicScope`, `classification`,
   `description`, `sourceIds`.
3. Set **`isDemo: false`**. When every dataset is false, the small "Illustrative demonstration data"
   note disappears from the charts.
4. Add the dataset to `src/content/references.ts` (type `"dataset"`).
5. Run `npm run validate` — it checks that the file exists and that the columns are found.
6. Open the explorer and check synchronisation (below).

You can have any number of charts: add or remove entries — the order in the file is
the order on the page.

## Checking graph synchronisation

- Hover over one chart: a cursor must appear at the same year on every chart, and the year
  label on the bottom axis must match the year you expect.
- Each chart's readout should show a value only where the CSV has a row for that time.
- Select each eruption on the timeline: the terracotta line must sit at the same x position in all
  charts and directly under the timeline marker.
- Drag across a chart to zoom: all charts must zoom to the same range. Reset with ⟲.
- Click near an eruption on any chart: that eruption must become selected.

## Time range

The charts and timeline show `timeRange` from `src/content/explorerSettings.ts`
(default 1200–1850, covering all five eruptions). Data outside the range is simply not shown,
and years a dataset does not cover appear as a gap — never extend or invent values to fill them.
