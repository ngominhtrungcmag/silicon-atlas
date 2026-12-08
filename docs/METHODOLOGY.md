# Benchmark methodology

Catalog seed records are provisional until reviewed against exact product pages. Release year means initial commercial availability where known; distinguish announcement dates. Catalog links are references, not measured results.

Every measured result must identify the chip variant, suite, exact version, workload, units, direction, backend, aggregation, configuration cohort, source URL, retrieval date, data rights, sample count and available system metadata. Keep desktop/mobile, GPU count, power limit, OS/driver and memory configurations distinct. Configuration keys must capture all workload settings relevant to comparability; unknown settings cannot be grouped as a valid cohort. Separate estimates and vendor claims from measured observations. Prefer median and publish sample counts and dispersion. Do not equate TDP to measured power. No cross-version score conversion. Missing values are null, never zero. No aggregate cross-workload ranking in v0.1.

Only rights-approved data may be committed. Before importing Blender snapshots, inspect current terms and actual format; retain source checksum, download date and exact release. Keep raw datasets outside Git where large. Never scrape restricted providers without authorization.

## Public reference observations (v0.2)

The separate blender-reference.json contains provider medians observed from the version-filtered Blender query on 2026-12-08; upstream crawl timestamp/snapshot ID is unavailable. This is a partial sample of desktop GeForce entries, not a snapshot download, not a representative selection, and not a controlled ranking. The browser displays sample counts and source links; it never merges these with strict measured cohorts. No dispersion can be inferred from median and count. For strict imports require explicit OS, backend, workload settings, exact SKU mapping and reviewed CC0 archive/export rights. Driver and power/cooling variability must be documented rather than inferred.

## Multi-provider reference observations (v0.2.4)

Additional rows in data/additional-references.json carry an explicit datasetId, provider, original device name, source, license, observed date and limitation note. Only matching provider, suite/version, workload, aggregation, unit, backend, OS and configuration may share a dataset ID. GPU core variants and board configurations are identified by the source device name; each dataset has at most one selected observation per catalog chip. Do not combine different Blender versions or ZLUDA and native HIP/CUDA. Public grouped CPU-name observations are not verified CPU-only results. Gaming FPS is separate from Blender samples/min; different test benches must not share a dataset. Strict benchmark records remain empty. See DATA-SOURCES.md.

## Refresh provenance (v0.2.5)

SourceAccess distinguishes indexed queries from individual benchmark submissions. SourceSnapshotDate remains null where unknown. A single submission has sampleCount=1 and its own dataset; its score is not interpreted as a representative average or compared to other test runs. Version-unfiltered provider medians remain external links only. The default chart points to the reviewed 5.3.0 reference dataset; shared explicit dataset IDs remain stable.
