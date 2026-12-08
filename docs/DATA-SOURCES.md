# Benchmark provider review — 2026-12-08

## Active public reference datasets

The catalog contains 123 chips. The 269 public observations span 52 datasets and 100 chip IDs. They comprise 259 additional rows and the original 10 Blender rows.

- Blender Open Data contributes 232 CC0-1.0 reference observations, including the original 10-row dataset. Source URL, device name, exact version, sample count, query backend and observation date are retained per row. Historical imports include indexed queries and individual submissions. The 5.3.0 refresh uses live provider queries with an unknown upstream snapshot date. [Data license and CC0 archive](https://opendata.blender.org/download/) · [Official announcement](https://www.blender.org/news/introducing-blender-benchmark/) · [Public query](https://opendata.blender.org/benchmarks/query/)
- Open GPU Benchmarks contributes seven official Cyberpunk 2077 observations from release 1.20.0.0, generated on 2026-11-22 and checked on 2026-12-08. We mapped and reformatted the provider’s 1080p Ultra Native and FSR 2.1 Quality rows for the RTX 2080 Ti, RTX 5080 and Steam Machine. Average FPS, 1% low and run counts match the release tables and per-GPU API summaries, which also identify the game version, graphics API and OS. Each observation has its own dataset for the recorded bench, OS and preset. The Steam Machine test bench used 32 GB of upgraded system RAM. The RTX 5080 observation retains its dataset ID and now identifies FSR 2.1 Quality correctly. [Open GPU Benchmarks](https://opengpubenchmarks.com/) · [CC BY 4.0 data license](https://opengpubenchmarks.com/license/) · [Release tables](https://opengpubenchmarks.com/benchmarks/) · [GPU API](https://opengpubenchmarks.com/api/v1/gpus.json) · [Test benches](https://opengpubenchmarks.com/api/v1/testbenches.json)
- MLCommons contributes 30 Apache-2.0 MLPerf Inference observations across 26 datasets. Each observation is one official Offline throughput result from an available Closed division datacenter system. [Datacenter benchmark](https://mlcommons.org/benchmarks/inference-datacenter/) · [Attribution and license text](../CREDITS.md#mlcommons-mlperf-inference)

## MLPerf Inference

Version 6.1 supplies 25 observations across 22 cohorts. The eight-accelerator systems cover AMD Instinct MI300X, MI350X and MI355X, plus NVIDIA B200, B300, GB200, GB300 and RTX PRO 6000 Blackwell Server Edition. Workloads are Llama 2 70B (99.9% accuracy target), DeepSeek-R1 and GPT-OSS 120B. The CPU-only systems use two Xeon 6787P, 6788P, 6972P or 6980P processors and run Llama 3.1 8B and Whisper. [Pinned v6.1 summary.json](https://github.com/mlcommons/inference_results_v6.1/blob/10ecdffda3bb94d71f0203a6ca8e20c17943f27c/summary.json) · [Apache-2.0 license](https://github.com/mlcommons/inference_results_v6.1/blob/main/LICENSE.md)

Version 5.1 supplies five observations across four separate eight-accelerator cohorts. Llama 2 70B (99.9% accuracy target) covers MI300X, MI325X, H200 SXM and B200. Stable Diffusion XL supplies the H100 SXM result. The official v5.1 summary uses the filename `summary_results.json` and reports accelerator counts per node. We multiplied by the node count to identify systems with eight accelerators total. The row links open the official run logs. [Pinned v5.1 summary_results.json](https://raw.githubusercontent.com/mlcommons/inference_results_v5.1/029742c79b1ec561e2f5a25d7daa585d2beebde1/summary_results.json) · [Apache-2.0 license](https://github.com/mlcommons/inference_results_v5.1/blob/main/LICENSE.md)

Each cohort holds release, model and accuracy target, scenario, units, software stack, operating system, declared weight data types and node, accelerator and host processor counts constant. GB200 and GB300 submissions use two nodes with four accelerators per node. For each selected configuration and chip we retain the highest published result among matching submissions. Scores measure full-system throughput in the reported units. Host hardware, memory, interconnect and tuning can affect throughput.

The v6.1 summary labels the four selected Whisper figures as Samples/s. Each official run log reports the same figure as tokens per second alongside a separate samples-per-second value. The catalog keeps the published figures, uses Tokens/s from the logs and links directly to those logs.

## Not yet publishing data

- [Geekbench Browser](https://browser.geekbench.com/): official [API](https://www.geekbench.com/api/api.html) supports CPU/GPU 6/7 and AI 1/2, key obtained from provider; [site terms](https://www.primatelabs.com/legal/terms-of-use.html) restrict reuse of site content and include benchmark results. API terms/permission must be reviewed for publication. A private-stage search client is available; no API credentials or live requests yet.
- [OpenBenchmarking](https://openbenchmarking.org/): Phoronix Test Suite results; source software licensing is not evidence of rights to redistribute the results. Review individual data rights. Historical [Zenodo archive](https://zenodo.org/records/5535465) requires license verification.
- Cinebench, PassMark, Notebookcheck, CPU-Monkey, SPEC and TechPowerUp: external links only, pending explicit permission/terms review.
- llama.cpp: reproducible self-run benchmark candidate, not yet imported.

Never infer scores from marketing claims, convert between benchmark versions, treat mixed-configuration summaries as strict cohorts, or auto-publish raw provider data. Sample counts are provider counts, not proof of statistical representativeness. Data source decisions are recorded in data/sources.json and the website methodology.

## 2026-12-08 refresh (v0.2.5)

Catalog additions from the Blender and gaming refresh include Intel Core Ultra Series 3, Intel Arc Pro Battlemage, AMD Ryzen AI 400 and Valve’s semi-custom AMD GPU. Each addition has a source link and a year basis. [Chip catalog](../data/chips.json)

The default Blender 5.3.0 GPU reference contains 56 exact medians. Separate 5.3.0 datasets cover OptiX (23), Metal (20), HIP (8), oneAPI (5) and CPU (44). Apple GPU rows use the largest listed GPU-core configuration for each mapped chip. Backend filters leave OS and other system settings unspecified. Use each row’s query URL and append `&response_type=datatables` to retrieve the provider JSON with the median and sample count. [Blender 5.3.0 query](https://opendata.blender.org/benchmarks/query/?blender_version=5.3.0&group_by=device_name)

Blender 5.3.0 was released on 2026-11-10. Stable 5.3.1 binaries were published on 2026-12-08 and 5.4.0 was available as an alpha build. Both version-filtered Open Data queries returned zero rows at review time. Existing historical version cohorts and three individual CPU submissions retain their provenance. [Stable binaries](https://download.blender.org/release/Blender5.3/) · [Daily builds](https://builder.blender.org/download/daily/) · [5.3.1 query](https://opendata.blender.org/benchmarks/query/?blender_version=5.3.1&group_by=device_name) · [5.4.0 query](https://opendata.blender.org/benchmarks/query/?blender_version=5.4.0&group_by=device_name)

MLCommons Endpoints 1.0, Training 6.1 and Geekbench 7 remain external references. [MLCommons results](https://results.mlcommons.org/) · [Geekbench Browser](https://browser.geekbench.com/)
