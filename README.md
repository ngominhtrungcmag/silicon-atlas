# Silicon Atlas

**Explore the evolution of silicon.**

An independent, open hardware intelligence project for comparing CPU, GPU, SoC and AI accelerator generations across vendors.

## Credits

Inspired by [Apple M-Chips Benchmarks](https://bpetrynski.github.io/apple-m-chips-benchmarks/), created by [@bpetrynski](https://github.com/bpetrynski). The original project also credits Reddit user [u/AlborzDesign](https://www.reddit.com/user/AlborzDesign/) for its chart inspiration. See [upstream repository](https://github.com/bpetrynski/apple-m-chips-benchmarks). Silicon Atlas is an independent implementation; it is not an official fork or an affiliated project. No upstream source code, artwork or benchmark table is copied.

## Quick start

Requires Node.js 20+ for tests and Python 3 for the local static server. No package installation or build step.

```sh
git clone https://github.com/ngominhtrungcmag/silicon-atlas.git
cd silicon-atlas
npm test
npm start
```

Open http://localhost:8080. For GitHub Pages choose Settings → Pages → Deploy from a branch → main / (root). Deployment is not enabled by this commit.

## Current scope (v0.2.4)

- Chart-first, generation matrix with original square chip tiles at left and aligned color-coded benchmark dots/range at right, vendor tabs, family/category/search filters, zero-based score axis, catalog mode, dynamic observations, full data table, comparison of up to four chips, CSV export and automatic/light/dark themes. Chart and comparison links retain filters and selections. No benchmark is invented for missing hardware.
- 92 provisional catalog entries across Apple, Intel, AMD, NVIDIA and Qualcomm. Six entries have selected specification fields reviewed against vendor documentation; other metadata needs review.
- Shareable comparison URLs, chronological performance bars, and 51 public reference observations across Blender and Open GPU Benchmarks, grouped by dataset, version and configuration. Mixed/unknown test conditions are not admitted to the strict benchmark dataset. No synthetic scores in production data. See [import instructions](collectors/blender/README.md).
- [Sources](data/sources.json), [methodology](docs/METHODOLOGY.md), [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), [credits](CREDITS.md).

## Licensing

Project code license is pending maintainer selection. Third-party data rights are separate. Do not import or redistribute benchmark data without checking terms.

## UI design

Uses Geist and Geist Mono via Google Fonts, a neutral editorial chart theme, and system font fallbacks. See [font credits](CREDITS.md#typography). No font binaries are committed.

See [UI design notes](docs/UI-DESIGN.md) for the chart layout, independent design and reference-data boundaries.

## Benchmark providers

See [data source review](docs/DATA-SOURCES.md). Geekbench's official API has a private-staging CLI, pending account credentials and permission to redistribute; no Geekbench scores are published. Open GPU Benchmarks is a limited pilot, not a substitute for established CPU benchmarks.
