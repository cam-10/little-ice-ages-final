# CLAUDE.md

## Design pass ground rules

These rules apply to all design work on this site.

- This is a visual/design pass only. Never change, reword, fix typos in, shorten, or "improve" any student-written text: blurbs, overviews, glossary definitions, How to Use outlines, headings written by the group. Keep the known glossary typos ("Explositivity", etc.) as they are.
- Never add, invent, or fill in content. Placeholders (About page, intro video, How to Use outlines) stay as placeholders until the group supplies the text.
- Never touch data, citations, the Sources page entries, or the glossary sources.
- Keep:
  - the single serif font stack (Cambria Math, Cambria, Georgia);
  - the deep blue #1c4587 header;
  - one accent colour for volcanoes/selection (now a historical map red, see Design direction below; no longer terracotta);
  - soft blue regional dots;
  - the map's ocean and land colors (#a9c2a9 land) in both themes;
  - light mode as default;
  - the Equal Earth projection;
  - sulfur graph as bars (no smoothing);
  - graph range 1200–1850;
  - no extra map layers;
  - overview opening as a side panel, not a pop-up.
- The "Draft — awaiting review" labels were removed for the final site (the group's decision); don't add them back. Keep the dev-only "Content check" badge (shown only with npm run dev).
- Keep all existing interactions working: map/timeline/graph selection sync, graph hover/drag-zoom/keyboard controls, glossary popups, the Komagatake/Parker timeline dot spacing, dark mode toggle, reduced-motion support, mobile bottom sheets and menu.
- After any change, run the test suite and the production build and confirm both pass.

## Design direction

The site should read as a printed historical atlas or a museum exhibit label, not a modern web app. Terracotta and the rounded/pill styling are no longer protected; they are being replaced.

1. **Accent colour:** a historical map red (vermilion or iron-oxide) in place of the terracotta/Claude orange: it should read as volcanic but clearly not as the common Claude orange. A darker shade is used for text. Same roles as before: volcanoes, selection, graph line. Contrast is checked in light and dark mode.
2. **Corners:** 0–2px radius on buttons, cards, panels, popovers and the map frame. No pill shapes anywhere, including the active nav link.
3. **Fewer boxes:** thin hairline rules and white space instead of card borders and shadows wherever possible, especially the Home step cards, the eruption cards and Sources.
4. **Links:** no decorative "→" arrows on UI links and buttons (never edit arrows inside student-written text). Links are plain underlined text; buttons are simple rectangles.
5. **Eyebrow labels:** no small uppercase labels above headings, except the course-name line on Home.
6. **"Fig." numbering:** on the map and graph titles only if it reuses the existing titles with no new wording; otherwise not used.
