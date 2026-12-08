# Chart-first interface

Inspiration: Apple M-Chips Benchmarks by @bpetrynski, which credits u/AlborzDesign. Independently written markup, CSS, chip tiles and chart logic; no source assets copied.

- Single-page editorial layout: headline, vendor and benchmark selectors, chart, takeaways, comparisons, complete table, methodology.
- The benchmark board uses a common zero-based linear score axis. Generation groups use explicit catalog generation labels or release years as fallback. Each generation occupies a single compact horizontal row: a matrix of original square chip tiles on the left; aligned score dots and a muted min–max range on the right. Generations are newest first. Score positions use a common zero-based axis. Overlapping dots move only vertically. Single Apple or GeForce families use variant-class colors; mixed families use vendor colors. Outlined catalog tiles indicate missing scores, never invented hardware. The reference project's published chart images were reviewed for layout; no HTML, CSS, JS, images or benchmark records were copied.
- Catalog mode retains the same generation grouping and shows no fabricated scores. Benchmark mode never substitutes missing data or combines reference and strict cohorts. Reference labels and sample counts remain visible. Raw score differences are not promised application speedups.
- Responsive chart and table scroll within their containers; keyboard focus, button pressed states and screen-reader labels are explicit. Theme cycles Auto, Light, Dark and persists locally.
- URL state includes vendor, family, category, dataset, search, view and selected chip IDs. Existing ?compare= URLs continue to work. Source links and credits remain visible.
- Existing datasets and collectors are unchanged. Browser smoke tests are separate from runtime dependencies.
