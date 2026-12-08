# Chart-first interface

Inspiration: Apple M-Chips Benchmarks by @bpetrynski, which credits u/AlborzDesign. Independently written markup, CSS, chip tiles and chart logic; no source assets copied.

- Single-page editorial layout: headline, vendor and benchmark selectors, chart, takeaways, comparisons, complete table, methodology.
- The benchmark board uses a common zero-based linear score axis. Generation groups use explicit catalog generation labels or release years as fallback. Each generation occupies a single compact horizontal row: a matrix of original square chip tiles on the left; aligned score dots and a muted min–max range on the right. Generations are newest first. Score positions use a common zero-based axis. Overlapping dots move only vertically. Single Apple or GeForce families use variant-class colors; mixed families use vendor colors. Outlined catalog tiles indicate missing scores, never invented hardware. The reference project's published chart images were reviewed for layout; no HTML, CSS, JS, images or benchmark records were copied.
- Catalog mode retains the same generation grouping and shows no fabricated scores. Benchmark mode never substitutes missing data or combines reference and strict cohorts. Reference labels and sample counts remain visible. Raw score differences are not promised application speedups.
- Responsive chart and table scroll within their containers; keyboard focus, button pressed states and screen-reader labels are explicit. Theme cycles Auto, Light, Dark and persists locally.
- URL state includes vendor, family, category, dataset, search, view and selected chip IDs. Existing ?compare= URLs continue to work. Source links and credits remain visible.
- Existing datasets and collectors are unchanged. Browser smoke tests are separate from runtime dependencies.

## Typography and visual tokens (v0.2.3)

The reference uses Geist and Geist Mono. Silicon Atlas now uses the same independently licensed font families through Google Fonts (Geist weights 400–800; Geist Mono 400–600), with system fallbacks and swap loading. Geist is used for headings, controls, body and chip names; Geist Mono for numeric values, chart axes, benchmark metadata, comparison scores and compact section labels. See [font project and license](https://github.com/vercel/geist-font) and [CREDITS](../CREDITS.md).

The independently authored stylesheet consolidates legacy chart rules into a single set of color, typography, spacing and radius tokens. Neutral cool-gray light background, white chart panels, near-black dark background, graphite chip tiles, pill selectors, subtle range bands and consistent data typography follow the visual direction of the reference. Tier colors adapt to light/dark mode. External fonts are optional for rendering; the browser uses fallbacks if Google Fonts is unreachable. No font binaries or upstream UI assets are committed. The existing chart layout, selection logic, datasets and collector remain unchanged.
