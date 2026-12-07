import esriConfig from "@arcgis/core/config.js";

/** The optional API key from .env.local (never hard-code keys in source). */
export const arcgisApiKey: string | undefined = import.meta.env.VITE_ARCGIS_API_KEY || undefined;

let configured = false;

/** One-time global ArcGIS configuration. */
export function configureArcGIS() {
  if (configured) return;
  configured = true;
  if (arcgisApiKey) esriConfig.apiKey = arcgisApiKey;
}
