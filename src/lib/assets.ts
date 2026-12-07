/**
 * Turns a content path into a URL the browser can load.
 *  - "content/events/laki/maps/x.png"  → "<site base>/content/events/laki/maps/x.png"
 *  - "/content/…"                      → same (leading slash is tolerated)
 *  - "https://…", "data:…", "blob:…"   → unchanged
 */
export function assetUrl(path: string | undefined | null): string {
  if (!path) return "";
  if (isExternalUrl(path) || path.startsWith("data:") || path.startsWith("blob:")) return path;
  const base = (import.meta.env?.BASE_URL ?? "/").replace(/\/+$/, "");
  return `${base}/${path.replace(/^\/+/, "")}`;
}

export function isExternalUrl(path: string): boolean {
  return /^(https?:)?\/\//i.test(path);
}
