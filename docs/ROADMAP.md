# Roadmap

- v0.1: Static explorer, source registry, catalog, comparison, timeline, CSV export, validation and upstream attribution.
- v0.2: Verify per-SKU specifications; expand Apple M Pro/Max/Ultra, Intel Core/Ultra/Xeon/Arc, AMD Ryzen/Threadripper/EPYC/Radeon/Instinct, NVIDIA GeForce/RTX PRO/Grace/accelerators, Qualcomm and mobile SoCs. Import a reviewed Blender snapshot, aggregate within exact test cohorts and show sample distribution. Add shareable links and performance generation charts.
- v0.3: MLCommons and reproducible local llama-bench datasets; performance per watt with measured energy, workload-specific comparisons and model memory estimator with explicit assumptions.
- v0.4: Rust/Tauri desktop runner on macOS, Linux and Windows; explicit opt-in community submission, anonymization and anti-abuse checks.
- v0.5: Versioned API, read-only MCP, DuckDB/Parquet, community data releases.

Acceptance: no fabricated scores, clear missing-data states, exact source and license traceability, reproducible import, mobile accessibility and deterministic validation.

See [feature plan](FEATURE-PLAN.md) for prioritized implementation details.

## v0.2 progress

Catalog expanded; selected vendor specifications, share links, public Blender reference observations and guarded import tooling added. Remaining: verify all SKU metadata, download and validate full raw Blender snapshot, publish exact-cohort medians with sample distributions, add cross-vendor results and verify browser rendering.

## v0.2.4 progress

Expanded provider reference observations, source registry, dataset-aware labels and a private-staging Geekbench API adapter. Remaining: request authorized Geekbench key and reuse permission, verify provider payload, import native HIP/oneAPI and more CPU cohorts, review full Blender archive, and verify MLPerf result rights/system mapping.

## v0.2.5 progress

Catalog and version-specific public observations refreshed, default benchmark moved to Blender 5.3.0. Still outstanding: raw snapshot ingestion, native AMD HIP and Intel oneAPI exact-version cohorts, representative CPU medians, Geekbench authorization, MLPerf system-level data modeling, and regular refresh workflow.
