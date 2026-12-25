# Observability

The site has no server code, so there are few signals to watch.

| Signal                                 | Where                     | Who looks        |
| -------------------------------------- | ------------------------- | ---------------- |
| Visits and Core Web Vitals             | Cloudflare Web Analytics  | Repository owner |
| Searches that lead to the site, errors | Google Search Console     | Repository owner |
| Failed deploys and smoke tests         | GitHub Actions, by email  | Repository owner |
| Links that broke or moved              | The monthly `links` issue | Repository owner |

To tie a problem to a release, compare the time it started with the `<meta name="release">` of the page and the deployment history in Cloudflare.

## Privacy

Cloudflare Web Analytics uses no cookies and does not follow people between sites. Cloudflare adds its script to the pages of `remotejobsfor.dev`, so it is not in this repository. To turn it off, open **Web Analytics** in the Cloudflare dashboard. The theme and the language picked by hand stay in the browser, in `localStorage`, and are never sent.
