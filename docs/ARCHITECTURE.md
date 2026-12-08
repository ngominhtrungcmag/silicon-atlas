# Architecture

Static HTML/CSS and ES modules, no dependencies, no backend. JSON catalogs and benchmark records are separate from presentation. Browser filters and comparison operate locally. Use GitHub Pages or any static server. Later collectors produce validated versioned datasets from authorized source adapters; Parquet and DuckDB are candidates for larger snapshots. Keep provider-specific parsing outside the UI. Treat unreviewed records as staging only. The first release deliberately has no benchmark scores.
