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

## Current scope (v0.1)

- Responsive catalog, filters, comparison of up to four chips, release timeline, CSV export and light/dark themes.
- 13 provisional catalog entries across Apple, Intel, AMD, NVIDIA and Qualcomm. Exact product references and release dates require review.
- Benchmark visualization infrastructure; no benchmark records are published yet. No synthetic scores in production data.
- [Sources](data/sources.json), [methodology](docs/METHODOLOGY.md), [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), [credits](CREDITS.md).

## Licensing

Project code license is pending maintainer selection. Third-party data rights are separate. Do not import or redistribute benchmark data without checking terms.
