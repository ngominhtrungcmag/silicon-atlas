# Benchmark provider review — 2026-12-08

## Active public reference datasets

- Blender Open Data: [data license (CC0 raw archive)](https://opendata.blender.org/download/), [official announcement](https://www.blender.org/news/introducing-blender-benchmark/), [query](https://opendata.blender.org/benchmarks/query/). Selected factual provider medians transcribed from version-filtered queries; no raw archive downloaded. Source URL, device name, version, sample count, query backend and observed date are retained per row. The queries were retrieved through indexed web results, so the actual provider snapshot date is unknown. The existing 10-row reference dataset is unchanged. New Apple GPU configurations, Apple M1 non-GPU names, NVIDIA CUDA, AMD ZLUDA, Intel Arc / RTX 3070, Intel CPU-name and Blender 5.3 GPU cohorts are kept separate.
- [Open GPU Benchmarks](https://opengpubenchmarks.com/): [CC BY 4.0 data license](https://opengpubenchmarks.com/license/), [release tables](https://opengpubenchmarks.com/benchmarks/). Attribution: Open GPU Benchmarks, release 1.20.0.0 (table generated 2026-11-22). Two selected Official Cyberpunk 2077 rows mapped to catalog IDs, reformatted and displayed with average FPS and 1% low. Distinct test benches are distinct one-row datasets. Game version is not reported in the table. The dashboard has a scaffold-data warning; no dashboard placeholder values are imported. This is a small independent community source, not an assertion of independent reproduction or broad validation.

## Not yet publishing data

- [Geekbench Browser](https://browser.geekbench.com/): official [API](https://www.geekbench.com/api/api.html) supports CPU/GPU 6/7 and AI 1/2, key obtained from provider; [site terms](https://www.primatelabs.com/legal/terms-of-use.html) restrict reuse of site content and include benchmark results. API terms/permission must be reviewed for publication. A private-stage search client is available; no API credentials or live requests yet.
- [MLCommons](https://mlcommons.org/benchmarks/inference-datacenter/): downloadable system-level inference results; review the particular release and redistribution terms, keep accelerator counts, precision, scenario, model, latency/throughput and submission division distinct.
- [OpenBenchmarking](https://openbenchmarking.org/): Phoronix Test Suite results; source software licensing is not evidence of rights to redistribute the results. Review individual data rights. Historical [Zenodo archive](https://zenodo.org/records/5535465) requires license verification.
- Cinebench, PassMark, Notebookcheck, CPU-Monkey, SPEC and TechPowerUp: external links only, pending explicit permission/terms review.
- llama.cpp: reproducible self-run benchmark candidate, not yet imported.

Never infer scores from marketing claims, convert between benchmark versions, treat mixed-configuration summaries as strict cohorts, or auto-publish raw provider data. Sample counts are provider counts, not proof of statistical representativeness. Data source decisions are recorded in data/sources.json and the website methodology.
