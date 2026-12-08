# Chart-first interface

Inspiration: Apple M-Chips Benchmarks by @bpetrynski, which credits u/AlborzDesign. Independently written markup, CSS, chip tiles and chart logic; no source assets copied.

- Single-page editorial layout: headline, vendor and benchmark selectors, chart, takeaways, comparisons, complete table, methodology.
- The benchmark board uses a common zero-based linear score axis. Generation groups use explicit catalog generation labels or release years as fallback. Tiles use one lane per observed chip to avoid overlaps. Vendor colors supplement names; color is not the sole identifier.
- Catalog mode retains the same generation grouping and shows no fabricated scores. Benchmark mode never substitutes missing data or combines reference and strict cohorts. Reference labels and sample counts remain visible. Raw score differences are not promised application speedups.
- Responsive chart and table scroll within their containers; keyboard focus, button pressed states and screen-reader labels are explicit. Theme cycles Auto, Light, Dark and persists locally.
- URL state includes vendor, family, category, dataset, search, view and selected chip IDs. Existing ?compare= URLs continue to work. Source links and credits remain visible.
- Existing datasets and collectors are unchanged. Browser smoke tests are separate from runtime dependencies.
