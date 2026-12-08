/**
 * Recovery for a page opened before the site was updated.
 *
 * Each update gives the site's code files new names and removes the old ones. A page
 * that was already open still asks for the old names when it loads the next part of
 * the site (for example the map), gets "not found", and shows an error such as
 * "Failed to fetch dynamically imported module". Reloading fetches the new version.
 * The reload happens at most once a minute, so a real outage cannot cause a loop.
 */

const KEY = "stale-build-reload";

/** True for the browser errors a missing (renamed) code file produces. */
export function isStaleBuildError(message: unknown): boolean {
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i.test(
    String(message ?? ""),
  );
}

/** Reloads the page to get the current version. Returns false if it already did so in the last minute. */
export function reloadForNewVersion(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false; // no storage: cannot guard against a loop, so do not reload
  }
  window.location.reload();
  return true;
}

/** Listens for missing-file errors anywhere on the page and reloads once when one happens. */
export function watchForStaleBuild() {
  // Vite reports a failed load of one of the site's own files with this event.
  window.addEventListener("vite:preloadError", (event) => {
    if (reloadForNewVersion()) event.preventDefault();
  });
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason as { message?: string } | undefined;
    if (isStaleBuildError(reason?.message ?? reason)) reloadForNewVersion();
  });
}
