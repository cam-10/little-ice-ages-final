// Copies dist/index.html to dist/404.html so client-side routes survive a page
// refresh on static hosts such as GitHub Pages.
import { copyFileSync, existsSync } from "node:fs";

if (existsSync("dist/index.html")) {
  copyFileSync("dist/index.html", "dist/404.html");
  console.log("postbuild: wrote dist/404.html (SPA fallback)");
}
