# Feature plan

The explorer stays zero-build HTML, CSS and JavaScript with relative paths for GitHub Pages. Collectors validate data outside the browser and stage it for review. Publish only observed scores with verified redistribution rights, source links and retrieval or observation dates. Keep public reference observations separate from strict measured cohorts. Compare only within an exact dataset, including its benchmark version, workload, backend and configuration. Represent missing values as null. See [architecture](ARCHITECTURE.md) and [benchmark methodology](METHODOLOGY.md).

## P0 — Immediate / next release v0.2.6

### Table column sorting and keyboard navigation

- **User Value** — Find chips by name, release year, score or sample count and navigate comparison controls with a keyboard.
- **Architectural Fit** — Add sortable header buttons to the existing HTML table and sort filtered rows in the browser.
- **Methodology / Data Constraints** — Sort scores and sample counts from the active dataset only. Keep missing values last in either sort direction.
- **Scope / Complexity** — Small. Add header controls, numeric and text sorting, and focus preservation when rows update.
- **Acceptance Criteria** — Tab reaches sort buttons, comparison checkboxes and links in reading order. Enter and Space activate sort buttons, the active header exposes `aria-sort`, and ties keep a stable order. Sorting preserves selected chips.

### Dataset quick-switcher and provider filter

- **User Value** — Find a benchmark with results for the current chip filters, including when the current dataset is empty.
- **Architectural Fit** — Extend the existing dataset selector and match counts. Use the current dataset ID and URL state to share the resulting chart.
- **Methodology / Data Constraints** — Group options by provider and label their exact version, workload and known backend or configuration. Keep reference labels and limitations visible. Every switch selects one dataset ID.
- **Scope / Complexity** — Small. Add a provider filter to the picker and reuse the empty-state switch action to recommend a dataset with matches.
- **Acceptance Criteria** — Choosing a provider narrows the dataset list. An empty state with a compatible alternative offers a one-click switch, preserves chip filters and selections, and updates the chart, table and URL together. If no dataset has matches, Catalog stays available.

### Chip detail dialog

- **User Value** — View a chip’s full available specifications and all datasets with a result for that exact SKU.
- **Architectural Fit** — Open a native dialog from a dedicated chip-name control in the table. Read the catalog and existing dataset rows by chip ID.
- **Methodology / Data Constraints** — Label reviewed specifications and provisional catalog fields with their sources. Show each result with its dataset, score, unit, sample count, provenance and reference limitations. Show an explicit empty state for missing specs or results.
- **Scope / Complexity** — Medium. Add the dialog and a per-chip dataset list with links to switch datasets.
- **Acceptance Criteria** — A chip’s results include datasets outside the current filters. Opening details preserves comparison selections. The dialog fits a phone viewport, supports keyboard navigation, and returns focus to its opener on close or Escape.

### Normalized relative baseline mode

- **User Value** — See relative performance against a selected chip at `1.0×` while keeping raw scores available.
- **Architectural Fit** — Use a pure model helper to derive chart values from the active dataset. Keep the dataset ID and baseline chip ID in shareable chart state.
- **Methodology / Data Constraints** — Use only positive, finite scores within the active dataset. Calculate score divided by reference for higher-is-better, and reference divided by score for lower-is-better. Label the ratio as relative benchmark performance and keep reference-data limitations visible.
- **Scope / Complexity** — Medium. Add a baseline selector, a relative chart axis and unavailable-state handling.
- **Acceptance Criteria** — Tests verify `1.0×` and faster/slower ratios in both directions. Raw scores remain available in the table. Missing scores produce no ratio, and changing datasets revalidates or clears the baseline before recalculation.

### Automated CI browser smoke, link and schema checks

- **User Value** — Catch responsive regressions, broken navigation and malformed records before a release.
- **Architectural Fit** — Extend the existing GitHub Actions workflow, `npm test` and Playwright smoke script against a local static server under a GitHub Pages-style subpath.
- **Methodology / Data Constraints** — Validate source registry references, provenance, exact cohort keys, approved rights and unique chip observations per dataset. Check local link targets and anchors, and validate external source URL format.
- **Scope / Complexity** — Small to medium. Add deterministic data and link assertions and extend smoke coverage at 390, 768 and 1440 pixels.
- **Acceptance Criteria** — Pull-request CI fails on invalid fixtures or broken local links and names the file and field or link. Browser smoke verifies dataset switching, keyboard operation and no page-level horizontal overflow at all three widths.

## P1 — Short-term / v0.3

### Performance per watt

- **User Value** — Compare workload efficiency where benchmark performance and power were measured together.
- **Architectural Fit** — Add optional measurement metadata to validated records and derive efficiency in the client when the benchmark has a meaningful performance rate.
- **Methodology / Data Constraints** — Require measured average power or derive it from measured energy and elapsed time for the same workload interval. Record the method, scope (device or whole system) and conditions. Require matching measurement scope and benchmark cohort for comparisons. Exclude TDP and rated power.
- **Scope / Complexity** — Medium. Add measurement validation, an efficiency view and an unavailable state.
- **Acceptance Criteria** — A known rate and measured-power pair yields the expected value and unit. The UI shows measurement scope, method and source. Rows without eligible measured power display unavailable.

### Local LLM inference collector and memory estimator

- **User Value** — Reproduce local `llama-bench` results and estimate whether a model will fit in VRAM or system memory.
- **Architectural Fit** — Run the collector locally under `collectors/` and emit candidate records outside the published data. Calculate the memory estimate in the browser from explicit inputs.
- **Methodology / Data Constraints** — Record runner version or commit, command, model revision, quantization, backend, hardware, GPU offload, prompt and generation lengths, batch size and repetitions. Keep prompt processing and token generation as distinct workloads. Document estimator assumptions for weight quantization, KV cache precision and context length, device placement and runtime overhead.
- **Scope / Complexity** — Large. Start with one `llama-bench` output format and a weight, cache and overhead breakdown.
- **Acceptance Criteria** — A documented command outputs a validated candidate with enough metadata to rerun it. Incomplete configurations fail validation. Changing quantization or context length updates the estimate, whose assumptions and estimated status are visible.

### MLCommons system-level inference schema

- **User Value** — Explore MLPerf Inference results at the submitted system level.
- **Architectural Fit** — Add a normalized system record and candidate adapter outside the browser, with separate dataset IDs and system labels in the static viewer.
- **Methodology / Data Constraints** — Retain release, original submission ID, system and accelerator count, model, scenario, division, precision, metric, software stack and source. Verify release-specific redistribution rights. Keep incompatible scenarios, models, divisions, precisions and system configurations in distinct cohorts.
- **Scope / Complexity** — Medium to large. Define the schema and validate it against one rights-approved release before adding a system view.
- **Acceptance Criteria** — A candidate traces back to its original submission and release. Validation rejects incomplete records and mixed cohorts. System-level results stay separate from chip-only rankings.

### Scheduled Blender Open Data and Open GPU Benchmarks refresh

- **User Value** — Keep coverage current and make each source change reviewable.
- **Architectural Fit** — Schedule a GitHub Actions job that stages candidates and a diff report as artifacts. Reuse existing validation and require review before merging into the static site.
- **Methodology / Data Constraints** — Verify terms and format at source. Inspect the Blender archive license and retain Open GPU Benchmarks CC BY 4.0 attribution, release and changes. Record URL, retrieval date, checksum and a source snapshot date where available. Keep public queries separate from raw cohorts and preserve existing IDs for the same benchmark definition.
- **Scope / Complexity** — Medium. Add scheduled acquisition, deterministic validation and a reviewable report.
- **Acceptance Criteria** — The same inputs produce the same records. New versions and configurations get distinct IDs. Rights, schema or mapping failures stop the candidate refresh and identify the failed check. Scheduled runs publish no production data directly.

## P2 — Medium-term / v0.4+

### Authorized Geekbench and OpenBenchmarking ingestion

- **User Value** — Extend benchmark coverage where terms permit collection and redistribution.
- **Architectural Fit** — Build on the private-staging Geekbench API client and use an approved OpenBenchmarking access method. Both adapters emit validated candidates for review.
- **Methodology / Data Constraints** — Verify collection and redistribution rights for each source and result set before ingestion. Require exact hardware mapping, suite version, workload, backend, configuration, source and sampling method. Deduplicate submissions and exclude personal metadata.
- **Scope / Complexity** — Large and dependent on provider authorization. Keep credentials private and bound request volume.
- **Acceptance Criteria** — Both pipelines identify the permission or license for each published result and reproduce their output from approved inputs. Ambiguous or unauthorized rows are rejected. Credentials and private raw responses stay out of source, logs and public artifacts.

### Raw-cohort distribution visualization

- **User Value** — See the spread behind a median and how many observations support it.
- **Architectural Fit** — Compute summaries in the offline importer from reviewed raw snapshots. Render min–median–max marks first, with a violin view possible when a reviewed cohort has sufficient samples.
- **Methodology / Data Constraints** — Compute every mark from one exact cohort and retain snapshot identity, aggregation and sample count. Keep large raw snapshots outside Git. Omit dispersion for median-only public reference rows.
- **Scope / Complexity** — Medium. Add validated summary fields, chart marks and a text equivalent after raw cohort ingestion is available.
- **Acceptance Criteria** — A known raw cohort yields the expected minimum, median, maximum and count. Labels describe an observed range. The summary is available by keyboard and screen reader, and no range appears for a median-only row.

### Versioned static JSON API and DuckDB export

- **User Value** — Analyze the same reviewed records in scripts, notebooks and local tools.
- **Architectural Fit** — Target v0.5 with versioned static JSON under the GitHub Pages project path and a downloadable DuckDB export generated offline from the same validated release.
- **Methodology / Data Constraints** — Preserve dataset IDs, reference or strict status, original score units, provenance, attribution and nulls in both formats. Export only data approved for redistribution.
- **Scope / Complexity** — Medium. Define a versioned schema, export command and checksum manifest.
- **Acceptance Criteria** — Each release has a discoverable schema version and stable file paths. Queries against DuckDB and JSON return matching cohort IDs, scores and missing values. Past releases remain addressable.
