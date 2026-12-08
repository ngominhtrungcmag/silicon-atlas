# Blender import

The [official raw archive](https://opendata.blender.org/download/) is CC0; inspect the included LICENSE.txt and schema before adapting it. The [query UI](https://opendata.blender.org/benchmarks/query/) exports CSV/JSON. The included CLI is a **normalized CSV adapter**, not a raw archive parser or scraper. Prepare rows from a reviewed export with one row per benchmark observation and columns exactly as shown in sample-header.csv. Device IDs must be mapped explicitly to catalog IDs; do not silently map laptop, multi-GPU or Apple GPU-core variants to generic SKUs. Use exact configuration keys and source URLs, and a single explicit rights review per input manifest. Input SHA-256 is recorded. CLI outputs a candidate JSON, never overwrites production data. No automatic publishing. Example:

```sh
npm run import:blender -- reviewed.csv candidate.json 2026-12-08
```

Require a human to review source license, mapping, cohort settings and output before merging into data/benchmarks.json. Quartiles describe the supplied sample set only. Do not mix sources or duplicate submissions. The public reference file is a manually transcribed version-filtered provider query, not a result of this importer.
