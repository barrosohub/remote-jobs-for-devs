# Performance budgets

`pnpm perf:check` runs in CI after the build. It adds up what a first visit downloads and fails when a page is over its limit in [`performance-budgets.json`](../performance-budgets.json).

| Page             | Measured scripts | Scripts limit | Measured total | Total limit |
| ---------------- | ---------------: | ------------: | -------------: | ----------: |
| Home             |          150 KiB |       160 KiB |        245 KiB |     260 KiB |
| Home, in Spanish |          150 KiB |       160 KiB |        245 KiB |     260 KiB |
| Largest category |          151 KiB |       160 KiB |        240 KiB |     260 KiB |
| Category index   |          151 KiB |       160 KiB |        229 KiB |     245 KiB |

Measured on 2026-12-25. Sizes are gzip, except the two fonts, which are compressed already. The total covers the page, its styles, its scripts, and both fonts. There are no images and, without the analytics token, no other origins.

## Field targets

At the 75th percentile, on mobile and on desktop separately:

| Metric | Target   |
| ------ | -------- |
| LCP    | ≤ 2.5 s  |
| INP    | ≤ 200 ms |
| CLS    | ≤ 0.1    |

Cloudflare Web Analytics reports the three once the site has traffic. Until then there is no field data, and the budget above does not prove these targets are met.

## Raising a limit

Change `performance-budgets.json` in the same pull request as the code that needs it, and say there what the reader gets in return. The home page grows with the list: about 0.4 KiB for each platform.
