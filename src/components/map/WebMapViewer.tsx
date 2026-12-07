// Separate viewer for a full ArcGIS Web Map item. Web Maps bundle their own
// basemap, layers and popups, so they are opened here rather than merged into
// the explorer's map.
import "@arcgis/core/assets/esri/themes/light/main.css";
import { useEffect, useRef, useState } from "react";
import WebMap from "@arcgis/core/WebMap.js";
import MapView from "@arcgis/core/views/MapView.js";
import PortalItem from "@arcgis/core/portal/PortalItem.js";
import Portal from "@arcgis/core/portal/Portal.js";
import { configureArcGIS } from "../../lib/arcgis/setup";
import { friendlyError } from "../../lib/arcgis/layerFactory";

export default function WebMapViewer({ itemId, portalUrl }: { itemId: string; portalUrl?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    configureArcGIS();
    const webmap = new WebMap({
      portalItem: new PortalItem({ id: itemId, ...(portalUrl ? { portal: new Portal({ url: portalUrl }) } : {}) }),
    });
    const view = new MapView({ container: ref.current, map: webmap });
    view.when().catch((err: unknown) => setError(friendlyError(err)));
    return () => view.destroy();
  }, [itemId, portalUrl]);

  return (
    <div className="relative h-[60vh] min-h-[360px] w-full bg-paper-2">
      <div ref={ref} className="absolute inset-0" />
      {error && (
        <div role="alert" className="absolute inset-x-4 top-4 rounded-md border border-paper-3 bg-surface p-3 text-[13px] text-warn">
          {error}
          <a className="link ml-2" href={`https://www.arcgis.com/home/item.html?id=${itemId}`} target="_blank" rel="noreferrer">
            Open on ArcGIS Online
          </a>
        </div>
      )}
    </div>
  );
}
