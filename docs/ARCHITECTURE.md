# Architecture

Static HTML/CSS and ES modules, no dependencies, no backend. JSON catalogs and benchmark records are separate from presentation. Browser filters and comparison operate locally. Use GitHub Pages or any static server. Later collectors produce validated versioned datasets from authorized source adapters; Parquet and DuckDB are candidates for larger snapshots. Keep provider-specific parsing outside the UI. Treat unreviewed records as staging only. The first release deliberately has no benchmark scores.

The v0.2 public reference file is deliberately separate from benchmarks.json. A local import CLI accepts a reviewed normalized CSV manifest with explicit cohort metadata; it emits a candidate output for manual review rather than auto-publishing.

The chart-first view uses pure model helpers for dataset isolation, generation grouping, zero-based axis ticks and URL state. Browser DOM renders chip tiles, source links and missing-data states; no third-party chart runtime is required.
