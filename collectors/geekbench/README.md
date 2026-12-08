# Geekbench Browser integration (not activated)
 
The [official Geekbench Browser API](https://www.geekbench.com/api/api.html) documents search endpoints for CPU v6/v7, GPU v6/v7 and AI v1/v2, authenticated using a user-account API key. Obtain a key and confirm that the intended collection and public redistribution are authorized by Primate Labs. API access alone is not redistribution permission. See [Terms of Use](https://www.primatelabs.com/legal/terms-of-use.html), particularly the site/content restrictions and treatment of benchmark results, and [Geekbench 7 EULA](https://www.primatelabs.com/legal/eula-v7.html).

With permission to use the API, set GEEKBENCH_API_KEY privately in your local shell and run:

```sh
npm run fetch:geekbench -- cpu_v7 "AMD Ryzen 9 9950X" ryzen9950x.json 1 20
npm run fetch:geekbench -- gpu_v7 "GeForce RTX 5090" rtx5090.json 1 20
```

The CLI requests one bounded page and saves raw responses under ignored .data-cache/geekbench/. It has no scraping fallback, no automatic retry or publication, and does not print the API key. Do not commit or serve raw files; local HTTP serving is intended only for trusted local access. Before a future approved import, inspect the actual response schema, exact device/SKU, CPU/GPU/AI suite and version, OS, GPU backend, model/runtime and sampling method; exclude duplicates, personal metadata and uncertain matches. A separate rights-reviewed normalized dataset adapter is still needed. Tests mock the API; no live key was provided or used.
