# Observability

The site has no server code, so there are few signals to watch.

| Signal                                                      | Where                     | Who looks        |
| ----------------------------------------------------------- | ------------------------- | ---------------- |
| Visits and Core Web Vitals                                  | Cloudflare Web Analytics  | Repository owner |
| Platforms opened and visited, filters used, donation clicks | PostHog                   | Repository owner |
| Searches that lead to the site, errors                      | Google Search Console     | Repository owner |
| Failed deploys and smoke tests                              | GitHub Actions, by email  | Repository owner |
| Links that broke or moved                                   | The monthly `links` issue | Repository owner |

To tie a problem to a release, compare the time it started with the `<meta name="release">` of the page and the deployment history in Cloudflare.

## Privacy

Cloudflare Web Analytics uses no cookies and does not follow people between sites. Cloudflare adds its script to the pages of `remotejobsfor.dev`, so it is not in this repository. To turn it off, open **Web Analytics** in the Cloudflare dashboard. PostHog counts four events: a platform was opened, its site was visited, a filter was used, and the donation link was clicked. Each one carries the platform or the filter, the language of the page, and a random number that lasts until the page is reloaded. The search text is never sent. There are no cookies, no profiles, and no PostHog script: [`src/shared/analytics.ts`](../src/shared/analytics.ts) has all of it. **Discard client IP data** must stay on in the PostHog project settings. To turn the events off, delete the `POSTHOG_TOKEN` variable in GitHub and deploy again.

The theme and the language picked by hand stay in the browser, in `localStorage`, and are never sent.
