import { useEffect, useState } from "react";
import type { DatasetConfig, LoadedDataset } from "../types/dataset";
import { loadDataset } from "../lib/data/loadDatasets";

/** Loads every configured dataset in parallel; each reports its own status. */
export function useDatasets(configs: DatasetConfig[]): LoadedDataset[] {
  const [loaded, setLoaded] = useState<LoadedDataset[]>(() =>
    configs.map((config) => ({ config, points: [], issues: [], coverage: null, status: "loading" })),
  );

  useEffect(() => {
    const ctrl = new AbortController();
    configs.forEach((config, i) => {
      loadDataset(config, ctrl.signal)
        .then((result) => setLoaded((prev) => prev.map((d, j) => (j === i ? result : d))))
        .catch(() => {
          /* aborted on unmount */
        });
    });
    return () => ctrl.abort();
  }, [configs]);

  return loaded;
}
