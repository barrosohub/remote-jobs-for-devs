# Performance budgets

`pnpm perf:check` runs in CI after the build. It adds up what a first visit downloads and fails when a page is over its limit in [`performance-budgets.json`](../performance-budgets.json).

| Page             | Measured scripts | Scripts limit | Measured total | Total limit |
| ---------------- | ---------------: | ------------: | -------------: | ----------: |
| Home             |          130 KiB |       136 KiB |        228 KiB |     240 KiB |
| Home, in Spanish |          130 KiB |       136 KiB |        229 KiB |     240 KiB |
| Largest category |          130 KiB |       136 KiB |        222 KiB |     240 KiB |

Measured on 2026-12-25. Sizes are gzip, except the two fonts, which are compressed already. The total covers the page with its styles inside, its scripts, and both fonts. It leaves out the platform icons, which load as the reader scrolls, and the analytics script that Cloudflare adds.

## Field targets

At the 75th percentile, on mobile and on desktop separately:

| Metric | Target   |
| ------ | -------- |
| LCP    | ≤ 2.5 s  |
| INP    | ≤ 200 ms |
| CLS    | ≤ 0.1    |

Cloudflare Web Analytics reports the three once the site has traffic. Until then there is no field data, and the budget above does not prove these targets are met.

## What keeps it fast

- Pages are built ahead of time and served from Cloudflare's cache, close to the reader. Files with a hash in the name are kept by the browser for a year. The page itself is always checked again, so a release shows up at once.
- The styles are inside the page, so the first paint takes one round trip less.
- Each row of the list becomes interactive on its own (`PlatformRow.tsx`). A change that renders every row again undoes this.
- The details of a closed row stay plain HTML until the row opens. React does no work for them when the page loads.
- There is no message library. [`src/i18n/format.ts`](../src/i18n/format.ts) covers the few features the texts use, and its tests compare it with the rules built into JavaScript. Starting react-intl took a phone longer than making the whole list interactive.
- `cn()` only joins class names. Two classes for the same property must not meet.
- Closed rows off the screen are not drawn until the reader gets near them.
- Links inside the site load the next page when the pointer rests on them.

## Raising a limit

Change `performance-budgets.json` in the same pull request as the code that needs it, and say there what the reader gets in return. The home page grows with the list: about 0.4 KiB for each platform.
