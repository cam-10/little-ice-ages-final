---
name: Volcanoes, Climate & Society
description: An interactive exhibit on major eruptions, climate records and human history
colors:
  gallery-white: "#ffffff"
  surface: "#ffffff"
  archive-blue: "#1c4587"
  archive-blue-deep: "#1d3a6b"
  archive-blue-deep-hover: "#152c53"
  stone-wash: "#f3f2ee"
  stone-line: "#e6e4de"
  hairline: "#eceae5"
  chart-axis: "#d6d3cc"
  chart-event: "#cfcac1"
  ink: "#2b2f36"
  ink-muted: "#636871"
  ink-faint: "#6f747c"
  ink-900: "#1f242b"
  ink-700: "#3b414b"
  iron-oxide: "#a63a28"
  iron-oxide-deep: "#8c2f1f"
  iron-oxide-soft: "#e2ada2"
  iron-oxide-tint: "#f6e6e2"
  iron-oxide-ink: "#8c2f1f"
  sulfur-ochre: "#b0703f"
  glacier-blue: "#4f7fae"
  glacier-tint: "#e8f0f7"
  impact-blue: "#3e6f9e"
  sage: "#6f8f78"
  sage-tint: "#ebf1ec"
  sage-ink: "#4f6f58"
  amber: "#c9962f"
  amber-ink: "#8a5a0b"
  warn: "#9a4f2d"
  map-land: "#a9c2a9"
  map-ocean: "#b3cde4"
  map-border: "#5f6b63"
  map-graticule: "#cadcec"
  map-label: "#3f4d3c"
  volcano-muted: "#a39a91"
  timeline-dot: "#b8b2a8"
  map-surround: "#fafaf7"
typography:
  display:
    fontFamily: "Cambria Math, Cambria, Georgia, Times New Roman, serif"
    fontSize: "3.75rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Cambria Math, Cambria, Georgia, Times New Roman, serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.11
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Cambria Math, Cambria, Georgia, Times New Roman, serif"
    fontSize: "1.875rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Cambria Math, Cambria, Georgia, Times New Roman, serif"
    fontSize: "16.5px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Cambria Math, Cambria, Georgia, Times New Roman, serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.14em"
  map-label:
    fontFamily: "Cambria Math, Cambria, Georgia, Times New Roman, serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.2
rounded:
  none: "0px"
  xs: "1px"
  sm: "2px"
  dot: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "56px"
components:
  button-deep:
    backgroundColor: "{colors.archive-blue-deep}"
    textColor: "{colors.gallery-white}"
    rounded: "{rounded.sm}"
    height: "44px"
    padding: "0 24px"
  button-primary:
    backgroundColor: "{colors.iron-oxide}"
    textColor: "{colors.gallery-white}"
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "0 16px"
  button-primary-hover:
    backgroundColor: "{colors.iron-oxide-deep}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "0 16px"
  button-secondary-hover:
    backgroundColor: "{colors.stone-wash}"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "0 16px"
  icon-button:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    size: "32px"
  index-entry:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.none}"
    padding: "12px 0 0"
  nav-link:
    textColor: "{colors.gallery-white}"
    rounded: "{rounded.sm}"
    padding: "6px 14px"
  site-header:
    backgroundColor: "{colors.archive-blue}"
    textColor: "{colors.gallery-white}"
    height: "60px"
  classification-badge:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    padding: "1px 6px"
  map-label:
    textColor: "{colors.ink}"
    typography: "{typography.map-label}"
  side-panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    width: "380px"
  overview-chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "6px 16px 6px 10px"
---

# Design System: Volcanoes, Climate & Society

## Overview

> **Direction change (December 2026): "The Printed Atlas".** The site should read as a printed historical atlas or a museum exhibit label, not a modern web app. Terracotta and the rounded/pill shapes are no longer protected and have been replaced (CLAUDE.md lists the steps):
> 1. **Accent (done):** Iron Oxide `#a63a28`, a historical map red, replaced terracotta in the same roles (volcanoes, selection, graph line); Iron Oxide Ink `#8c2f1f` for text. Contrast checked in both themes.
> 2. **Corners (done):** 2px on buttons, cards, panels, popovers and the map frame; no pills anywhere, including the active nav link. Only data marks (map and legend dots, timeline points) stay round.
> 3. **Fewer boxes (done):** hairline rules and white space instead of card borders on the Home steps, the eruption index, Sources and the timeline/graphs block.
> 4. **Links (done):** plain underlined text, no decorative arrows on UI links or buttons (student text untouched); buttons are simple rectangles.
> 5. **Eyebrows (done):** none above headings, except the course line on Home. "On this page" and "Map key" stay as sentence-case labels.
> 6. **"Fig." numbering (done for the graphs):** "Fig. 1–3" before the graphs' existing titles. The map has no visible title, so it is not numbered.
>
> The sections below describe the build as it now stands.

**Creative North Star: "The Quiet Gallery"**

The site is a calm museum room. Walls are white, objects are few, and each one has space around it and a small, precise label. The objects are the map, the timeline, the graphs and the students' writing. The interface is the room, not the exhibit, so it stays quiet: one serif voice, square corners, hairline rules instead of boxes, and colour kept back for meaning. Iron Oxide marks eruptions and selection. Blue marks places and links. Sage marks the land.

Density is generous on reading pages (Home, How to Use, Sources, About) and tighter in the Explorer, where the map, timeline and graphs share one screen. The Explorer packs its information but keeps the same quiet materials: on a laptop screen the map, the timeline and the first graph all fit in the first view. The overview card and map key sit on the map as solid white plates; the reading panels slide in beside it. Cards rest on the page with a thin border and, where they hover over content, a gentle lift.

The look must read as made by people for this subject, not as a generic template. It earns that through restraint and precise detail, not ornament.

**Key Characteristics:**
- One serif typeface for everything, headings and interface alike.
- White gallery walls with warm stone greys for washes and hairlines.
- A deep archive-blue header band as the single heavy colour block.
- Iron Oxide is reserved for eruptions and the selected state.
- Soft blue for regional-impact places, links and focus; sage for land.
- Square corners (2px) everywhere; only data marks are round.
- In the page flow, hairline rules and white space instead of boxes; only things that float over the map carry a border and shadow.
- Text links are underlined; no decorative arrows.
- Volcano names on the map are set in the same serif as the page, with a white halo, and appear only when they are needed.
- Light mode is the default. Dark mode swaps every colour token but keeps the same roles.

## Colors

A restrained, earthy museum palette: white walls and warm stone neutrals, with three muted accents (iron-oxide red, glacier blue and sage), each holding one meaning.

### Primary
- **Iron Oxide** (`iron-oxide`): the eruption colour. It's used for volcano markers on the map and in the hero, the selected timeline dot and its soft halo, the year numerals in the Home eruption index, the Home step numerals, and the primary button. **Iron Oxide Deep** is its hover state. **Iron Oxide Soft** is used for hover borders and hovered timeline dots. **Iron Oxide Tint** is the logo tile and the faint selected backgrounds. **Iron Oxide Ink** is the same hue darkened for text (years, dates, the selected timeline label), so it reads at 5.4:1 on white; fills and markers keep Iron Oxide.
- **Archive Blue** (`archive-blue`): the sticky site header band, the only large block of saturated colour. **Archive Blue Deep** fills the main call-to-action button ("Explore climate history"); in dark mode it lightens to `#3566b4` (hover `#2f5ea8`) so it still stands out from the dark page.

### Secondary
- **Glacier Blue** (`glacier-blue`): links, focus rings, text selection, step icons, the zoomed-range band on the timeline and the Northern Hemisphere temperature line. **Glacier Tint** is the pale blue wash behind ranges.
- **Impact Blue** (`impact-blue`): the regional-impact dots on the map, in the legend and in the overview's list of places. It is always a white-ringed dot.

### Tertiary
- **Sage** (`sage`): the Southern Hemisphere temperature line, and the logo's plume stroke. **Sage Ink** is sage darkened for text: the course line on the Home hero (5.6:1 on white). **Map Land** is the sage-green land fill of the Equal Earth map, and **Map Label** is its dark green place text.
- **Sulfur Ochre** (`sulfur-ochre`): the bars of the volcanic sulfur injection graph, and only those. In dark mode every graph series is mixed 82% with white (`.chart-series` in `src/styles/index.css`) so lines and bars stay legible on the dark page.

### Neutral
- **Gallery White** (`gallery-white`, also `surface`): the page background, cards, panels and dialogs.
- **Stone Wash** (`stone-wash`): very light panels, hover fills on secondary and ghost controls, and placeholder outlines.
- **Stone Line** (`stone-line`): hairline rules between entries, section dividers, floating-plate borders and the timeline baseline. **Hairline** is the chart gridlines and inner dividers.
- **Chart Axis / Chart Event** (`chart-axis`, `chart-event`): graph axes and eruption marker lines.
- **Ink** (`ink`): body text. **Ink Muted** is used for secondary text, captions and inactive nav. **Ink Faint** is used for step numbers, true-date ticks and the faintest labels. **Ink 900 / Ink 700** are dark ink used sparingly for emphasis.
- **Map Ocean, Map Border, Map Graticule** (`map-ocean`, `map-border`, `map-graticule`): the basemap. **Volcano Muted** is the greyed volcano marker, and **Timeline Dot** is the resting timeline marker.
- **Amber / Amber Ink** (`amber`, `amber-ink`): everything still to be supplied. Amber Ink is the italic text of "Draft — awaiting review" badges and placeholder notes; Amber at 55% is the dashed outline of placeholder blocks. **Warn** (`warn`) is warning and error text.

### Named Rules (placeholders)
**The One Placeholder Rule.** Anything the group has not supplied yet looks the same everywhere: inline text in Amber Ink italic, blocks in a dashed amber outline on a faint amber wash (`src/components/ui/Placeholder.tsx`). Unfilled values written in square brackets in content files show in that style without the raw brackets.

**Dark mode** (`html.dark` in `src/styles/index.css`) redefines the same tokens rather than adding new ones:
- paper `#12161c`;
- surface and stone wash `#1a1f26`;
- stone line `#414b58`;
- hairline `#313945`;
- header `#122d58`;
- text `#e4e7eb`, muted `#a8afb9`, faint `#8c949e`;
- the accents brighten: iron-oxide red `#d9705a` (text `#e3836f`), glacier `#82addb`, sage `#8fb59a`.

The map's land and ocean colours do not change between themes; only the area around the globe (`map-surround`, `#fafaf7`) darkens to `#161b22`. Because the map itself stays light, the volcano names on it keep dark Ink with a white halo in both themes.

### Named Rules
**The One Meaning Rule.** Each accent carries one meaning: iron-oxide red is eruptions and selection, blue is places, links and focus, sage is land and labels, and ochre is sulfur. Never borrow an accent for decoration.

**The Readable Accent Rule.** Accent colours used as text use their Ink shade (Iron Oxide Ink, Sage Ink, Amber Ink) and meet 4.5:1; the lighter accent is kept for fills, markers and lines.

**The Single Band Rule.** Archive Blue is the only large field of saturated colour, and it lives in the header. Everything below it is white and stone.

## Typography

**Display Font:** Cambria Math (with Cambria, Georgia, Times New Roman, serif)
**Body Font:** the same stack
**Label/Mono Font:** the same stack; numerals use `tabular-nums` where years align

**Character:** a single scholarly serif does every job, from the hero title to the nav links. That gives the exhibit the voice of a printed catalogue rather than an app. Hierarchy comes from size and weight, never from a second family.

### Hierarchy
- **Display** (600, 3rem rising to 3.75rem at `sm`, line height 1.05): the site title on the home hero only.
- **Headline** (600, 2.25rem): page titles in the reading-page header block.
- **Title** (400, 1.875rem on reading pages, 1.5rem for home section headings): section headings ("Volcanoes covered in this project", How to Use sections).
- **Subtitle** (400, 18px): card headings such as the "How it works" steps.
- **Body** (400, 16.5px, line height 1.625): blurbs, overviews and prose, in a 3xl (48rem) measure. Secondary copy is 14–16px in Ink Muted.
- **Label** (600, 11px, letter-spacing 0.14em, uppercase): only the course line on the Home hero, in Sage Ink. "On this page" and "Map key" are 12.5–14px semibold sentence case in Ink Muted.
- **Small UI** (13–14px): nav links, button text, captions; badges and legend at 11–12px. Nothing on the site is set below 11px (the Esri credit, drawn by the map library, is the one exception).
- **Map label** (700, 13px; 14px for the selected volcano): volcano name and year over the map, HTML text in the site stack with a four-layer white text-shadow halo.

### Named Rules
**The One Voice Rule.** One serif stack everywhere. Never introduce a sans-serif, a display face or a monospace. The single exception is text ArcGIS draws itself (country names when zoomed in): its WebGL renderer can only use fonts from Esri's font server, which has no Cambria Math, so it is named as the Arial Unicode MS it falls back to (`MAP_FONT` in `src/lib/arcgis/projection.ts`). Anything new written on the map is HTML over the map, not ArcGIS text, so it keeps the serif.

**The Quiet Label Rule.** Uppercase is used only for the Home course line and the small source-type and status tags. Headings stay in sentence case, with no label above them.

## Layout

- **Container:** `container-wide` centres the content at a 1280px maximum, with 16px side padding on mobile, 24px at `sm` and 32px at `lg`. Reading text is held to a 3xl (48rem) column.
- **Breakpoints:** sm 640px, md 768px, lg 1024px, xl 1280px (the Tailwind defaults). Touch devices (`pointer: coarse`) are a further condition: small controls gain a 44px tap area there.
- **Home:**
  - a two-column hero (text 1.1fr, a slowly turning orthographic globe 1fr) that stacks below `md`;
  - the class video beside its text from `lg`, before the steps;
  - "How it works" as four numbered steps on a hairline (a compact list on phones);
  - full-width sections divided by a single Stone Line border;
  - each section 56px tall in padding (`py-14`).
  - The eruption index forms a 2 / 3 / 6 column grid of entries, each under a hairline rule (no boxes).
- **Reading pages:**
  - a bordered page header block (48px padding);
  - then a two-column body: an "On this page" nav of 220px beside the content on How to Use (the section being read is marked with an iron-oxide red rule), or prose beside a 340px aside on About. Below `lg` the How to Use list folds into a collapsible "On this page" panel above the sections.
  - Sources: one row of filters (search, source type, event), then a single 38rem column of source entries divided by hairline rules, only as wide as the citations (62ch).
  - Sections are 56px apart.
- **Explorer:**
  - the map stage: `clamp(480px, 100vh − 380px, 760px)` tall on desktop, most of the first screen with the timeline below it; `clamp(232px, 62vw, 520px)` on phones, about the shape of the Equal Earth world so there are no empty bands;
  - side panels float over its right edge (380px, 440px from `xl`); on phones they are bottom sheets;
  - the 72px timeline;
  - then the stacked graphs, 84px each, or 112px with a third gridline once the graph area is 900px wide, all sharing one horizontal margin so the years line up exactly.
  - Map overlays: zoom controls top-left, the overview card beside them, the map key bottom-left in the same column as a selected eruption's card (on a short map its list scrolls rather than sliding under the card) and bottom-right while the list of all volcanoes fills the left side.
- **Rhythm:** 8, 12, 16, 24 and 32px steps; 24px is the default gap between index entries.

### Named Rules
**The Shared Axis Rule.** The timeline and every graph use the same left and right margins and the same year scale. A year must sit at the same x position in all of them.

**The Gallery Wall Rule.** Reading pages keep generous white space: wide section padding, a single measure for prose and no more than one bordered element per idea.

## Elevation & Depth

The system is softly lifted. Content in the page flow sits flat, separated by hairline Stone Line rules and white space rather than boxes. Anything floating over the map or over other content carries a gentle shadow, scaled to how far it floats. The overview card and map legend use a whisper of a shadow. The side panels, glossary popups and info popovers use a soft medium shadow. Modal dialogs use the deepest one.

### Shadow Vocabulary
- **Rest** (`box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)`, Tailwind `shadow-sm`): the overview card, map legend, map control buttons and the content-check button. The overview card and legend are solid Surface, with no backdrop blur.
- **Float** (`box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`, `shadow-lg`): the volcano overview panel, regional impact panel, glossary popup and info popover.
- **Overlay** (`box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25)`, `shadow-2xl`): modal dialogs. The content-check panel uses `shadow-xl`.
- **Sheet** (`box-shadow: 0 -8px 24px rgba(0,0,0,0.12)`): phone bottom sheets, cast upward over the page.
- **Selection Halo** (`box-shadow: 0 0 0 4px rgba(166,58,40,0.18)`): an iron-oxide red glow ring around the selected timeline dot. Its map counterpart is a 34px iron-oxide red disc at 16% with a 55% ring around the selected volcano.

### Named Rules
**The Float-Only Shadow Rule.** Shadows belong to things that float over other content. Content in the normal page flow uses hairline rules, not boxes or shadows.

## Shapes

Square, like a printed plate:
- every radius step in the theme is 2px (`--radius-sm` to `--radius-3xl` in `src/styles/index.css`), so buttons, nav links, panels, popovers, dialogs, badges, the logo tile and the map frame all have 2px corners;
- there are no pills: the active nav link, the loading and hint notices, the collapsed overview chip and the Content check badge are 2px rectangles;
- `rounded-full` is kept only for data marks: map and legend dots and the timeline points.

Markers are simple geometry: volcanoes are iron-oxide red triangles with a white stroke, and regional impacts are white-ringed blue circles. Borders are always 1px hairlines in Stone Line; the only dashed border is the amber outline of a placeholder the group has not yet filled in.

## Components

### Buttons
Simple rectangles that stay out of the content's way.
- **Shape:** 2px corners, no arrow icons. Small buttons are 32px tall, medium 40px and large 44px, with medium-weight 13–15px text.
- **Deep:** Archive Blue Deep with white text, for the single main call to action on Home.
- **Primary:** Iron Oxide with white text; its hover darkens to Iron Oxide Deep.
- **Secondary:** a white surface with a Stone Line border and Ink text; it fills Stone Wash on hover.
- **Ghost:** Ink text with no fill; it fills Stone Wash on hover.
- **Icon button:** a 32px square with 2px corners, in Ink Muted, filling Stone Wash on hover. Every icon button has a label.
- **Focus:** a 2px Glacier Blue outline with a 2px offset. **Disabled:** 40% opacity.

### Entries and plates
- **In the page flow, no boxes:** the Home steps, the eruption index, the Sources list and the timeline/graphs block are separated by 1px Stone Line rules and white space.
- **Home steps:** a plain Iron Oxide Ink numeral (18px serif) sitting on each step's hairline rule.
- **Eruption index:** under a hairline, a large Iron Oxide Ink serif year, a semibold name (underlined on hover), a muted country line and an underlined blue "Explore".
- **Floating plates** (overview card, map key, side panels, popovers): Surface with a 1px Stone Line border, 2px corners and the shadow for their height (see Elevation). Placeholder entries use the dashed amber placeholder outline.
- **Links:** underlined at rest (Glacier Blue at 30% underline, full on hover; muted links such as "All volcanoes" and "Back to overview" use a 40% current-colour underline). No decorative arrows; external links keep their small external-link icon.

### Chips / Badges
- **Classification badge:** a 10.5px muted label in a 2px-corner Stone Line outline (Observational, Reconstructed, Modeled, Illustrative).
- **Status badge:** an italic 11.5px Amber Ink line, "Draft — awaiting review". It carries no box, and it stays visible until content is reviewed.

### Navigation
- **Header:** a sticky Archive Blue band, 60px tall, with the logo tile and the serif site title (18px, semibold) on the left.
- **Nav links:** rectangular links (2px corners) on the right. White at 75% at rest, with a white 10% fill on hover. The active link is full white, medium weight, with a white 15% fill.
- **Controls:** the moon/sun theme toggle sits at the end of the nav.
- **Mobile:** below `md`, the nav collapses into a menu button that opens a stacked list under a white hairline.

### Event Timeline (signature)
- A single Stone Line baseline, aligned to the graph margins.
- **Markers:**
  - one marker per eruption at its true date;
  - resting dots are 10px Timeline Dot circles with a white ring;
  - the selected dot grows to 16px in Iron Oxide with a Selection Halo.
- **Labels:** the year (13.5px, semibold, tabular) and short name sit above or below the line, nudged sideways when they would collide.
- **Close eruptions:** eruptions too close to click apart are fanned out 26px apart, with a faint tick marking their shared true date. Each marker's click target is as wide as the gap to its neighbours allows, from 26px up to 44px.
- **Phones:** below 560px the labels show the year only, and the selected eruption's year and short name repeat in Iron Oxide Ink under the line.
- **Controls:** Previous / Next chevrons at both ends. Arrow, Home and End keys move the selection.

### Synced Graphs (signature)
- The sulfur graph comes first, as Sulfur Ochre bars for each eruption.
- The hemisphere temperature lines follow, in Glacier Blue (north) and Sage (south).
- All graphs share one axis, a hover cursor, drag-to-zoom and a vertical marker for the selected eruption.
- The pointer cursor snaps to whole years, and onto a sulfur bar within a few pixels, so every readout and the year chip on the axis name the same year.
- The "1961–1990 average" baseline label sits at the right end of its dashed line, and moves to the left end when the selected eruption's line would cross it.
- Gridlines are Hairline and axes are Chart Axis. Hover labels sit on a Surface plate beside the cursor.

### Map (signature)
- **Volcano names:** HTML text over the map in the Map label style, centred above the triangle and kept inside the map's edges; hidden from screen readers (the list beside the map names them). With nothing selected only the volcano under the pointer is named; with an eruption selected, its name stays shown.
- **Framing:** selecting an eruption fits the volcano, its name and all its regional-impact dots inside the part of the map not covered by the overview card or side panel, with generous room around the volcano so it never lands clipped at an edge.
- **Loading picture:** until the interactive map has drawn, a still d3 Equal Earth picture in the same ocean, land and graticule colours, with the six iron-oxide red triangles, fills the box under the "Loading map…" notice, then fades out (no fade with reduced motion). It is never shown together with the live map.

### Side Panels and Popups
- **Side panels:** the volcano overview and regional impact panels float over the right of the map with the Float shadow and 2px corners. While the overview is open, the overview card shrinks to a one-line chip with 2px corners: "All volcanoes" (underlined), a hairline divider, and the volcano's name.
- **Bottom sheets (phones):** the same panels are sheets fixed to the bottom of the screen with a 40px grip bar. The grip snaps between half height (46vh) and most of the screen (72vh): drag or tap. Regional blurbs open at half height and the page scrolls the map under the header, so the dot stays in view; the full overview opens at 72vh.
- **Links out of the map:** each overview panel and regional blurb ends, below a hairline, with a plain 14px link "See the sources for [eruption]" that opens Sources filtered to that eruption (`?event=`); the shared Komagatake/Parker panels name both. The map key ends, below a hairline, with a 12px "How to read this map" link to How to Use. Neither carries an arrow.
- **Glossary terms:** shown with a dotted underline in the text. Their popups are 300px Float cards (narrower on small screens), anchored to the term, opened by hover, focus or tap, and closed with Esc.

### Touch targets
- On touch screens (`pointer: coarse`), small controls (icon buttons, "What does this show?", the overview card's links, panel close buttons, timeline chevrons, footer links, source links) get an invisible 44×44px tap area from the `.touch-target` class; how they look does not change.

### Maintainer tools
- **Content check** (development only, or `?contentcheck`): a small icon-and-count badge (2px corners) at the bottom-right at 80% opacity, full wording in its label; it opens the issue list.

## Do's and Don'ts

### Do:
- **Do** keep the single serif stack (Cambria Math, Cambria, Georgia) for every piece of text.
- **Do** keep the Archive Blue header (`#1c4587`; its dark-mode counterpart is `#122d58`), and keep the map's sage land (`#a9c2a9`) and ocean colours unchanged in both themes.
- **Do** use the one accent (Iron Oxide, the historical map red) only for volcanoes and the selected state, and Impact Blue only for regional-impact dots.
- **Do** show sulfur as bars, never as a smoothed line, and keep the graphs on a 1200–1850 range with a shared axis.
- **Do** give floating panels the soft Float shadow, and separate in-flow content with hairline rules and white space rather than boxes.
- **Do** keep corners at 2px and text links underlined, with no decorative arrows.
- **Do** keep light mode as the default and define dark mode by redefining the same tokens.
- **Do** leave placeholders visibly as placeholders, in the one placeholder style: dashed amber outlines and Amber Ink italic text.
- **Do** draw any new text on the map as HTML over it, in the site stack, not as ArcGIS text symbols.
- **Do** give every small control at least a 44px tap area on touch screens (`.touch-target`).

### Don't:
- **Don't** change, reword, shorten or "fix" any student-written text, including known typos, for the sake of layout.
- **Don't** introduce a second typeface, a gradient, or a new accent hue.
- **Don't** add map layers, switch away from the Equal Earth projection, or turn the overview side panel into a pop-up.
- **Don't** use heavy shadows on cards in the page flow, or more than one large colour field per screen.
- **Don't** add gradients, glassy blur or decorative glows. The only halos in the system are the selection rings (timeline dot and map volcano) and the white legibility halo behind map names.
