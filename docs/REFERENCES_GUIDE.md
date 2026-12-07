# References guide

All sources live in **one file**: `src/content/references.ts`. Everything else — events,
sections, regional-impact blurbs, map layers and datasets — points to a source by its **ID**.

## Adding a reference

```ts
{
  id: "oppenheimer-2003",               // unique; lowercase, author-year is a good pattern
  type: "article",                      // article | book | dataset | map | video | historical | website | other
  status: "verified",                   // verified | needs-verification | example
  authors: ["Oppenheimer, C."],         // "Family, Given" — use an organisation if no person
  title: "Full title as published",
  journal: "Progress in Physical Geography", // articles
  volumeIssuePages: "27(2), 230–259",
  publisher: "Publisher / archive / data centre",
  year: 2003,
  doi: "10.1191/0309133303pp379ra",     // without https://doi.org/
  url: "https://…",                     // if there is no DOI
  accessed: "2026-11-02",               // for websites and datasets
  notes: "Optional note shown under the entry",
  eventIds: ["tambora-1815"],           // events this source is about (for filtering)
},
```

**Status** is shown to visitors: *Needs verification* and *Format example* entries are tagged
on the Sources page. Only mark a source `verified` after someone has checked every field
against the original. Do not invent or guess citation details.

The entries currently tagged `needs-verification` are suggested starting points added by the
site developer; each must be checked (or deleted) by the group. Entries tagged `example` are
format examples and must be deleted before presenting.

## Connecting sources to content

| Where | How |
| --- | --- |
| Inline in section text | `…in the summer of 1816 [@smith-2019].` or several: `[@smith-2019; @jones-2020]` |
| Under a section | `sourceIds: ["smith-2019"]` in the section |
| Whole event | `sourceIds` on the event, and/or `eventIds` on the reference |
| Map layer | `sourceIds` on the layer (shown in the layer's details) |
| Dataset/chart | `sourceIds` on the dataset (shown by the chart's ⓘ button) |
| Regional-impact blurb | `sourceIds` on the dot and inline `[@id]` in its `summary` (shown in the side panel) |
| Volcano overview | `sourceIds` in `overview` and inline `[@id]` in its text |
| Class introduction video | credit line in `src/content/introVideo.ts`; add a reference of type `"video"` if needed |
| Images | `sourceIds` on the image |

Inline citations appear as “(Smith 2019)” links that jump to the entry on the Sources page.

## Avoiding broken citation links

- Copy IDs exactly — they are case-sensitive.
- Run `npm run validate`. It warns about every `sourceIds` entry or `[@id]` that does not exist,
  and about references linked to unknown events.
- A broken inline citation is shown in red as *“missing source: id”* on the page, so it is easy to spot.
- Check DOIs by opening `https://doi.org/<your DOI>`.
- Never delete a reference that is still cited — search the project for its ID first.

## Maps and the class video

Add a student's own map, or the class video, as a reference (type `"map"` or `"video"`, authors = the
students), *and* add separate references for the data or footage it is based on.
