# Release runbook

The repository owner owns releases. Every merge to `main` that passes CI is deployed to Cloudflare Workers by the `deploy` job in `.github/workflows/ci.yml`. Nobody deploys from a laptop, except to recover from a failure.

## First deploy

The `deploy` job is skipped until `CLOUDFLARE_ACCOUNT_ID` exists.

1. In GitHub, open **Settings > Actions > General** and allow actions. While they are off, neither CI nor the monthly link check runs.
2. In Cloudflare, create an API token from the **Edit Cloudflare Workers** template, limited to one account.
3. In GitHub, open **Settings > Secrets and variables > Actions** and add:

   | Kind     | Name                    | Value                                                           |
   | -------- | ----------------------- | --------------------------------------------------------------- |
   | Secret   | `CLOUDFLARE_API_TOKEN`  | The token from step 2                                           |
   | Variable | `CLOUDFLARE_ACCOUNT_ID` | The account ID from the Cloudflare dashboard                    |
   | Variable | `POSTHOG_TOKEN`         | Optional. The PostHog project token, `phc_...`, to count events |
   | Variable | `ALLOW_INDEXING`        | `true` to let search engines list the site                      |
   | Variable | `SITE_URL`              | `https://remotejobsfor.dev`                                     |

4. Merge to `main`, or run the last CI workflow on `main` again.

## Domain

The site lives at `https://remotejobsfor.dev`, registered in the same Cloudflare account and attached to the Worker under **Settings > Domains & Routes**. The `workers.dev` address still answers, and its pages name the domain as the canonical address.

`ALLOW_INDEXING` is `true`. Without it, pages carry `noindex`.

To change the domain:

1. Add the new domain to the Worker in Cloudflare, under **Settings > Domains & Routes**.
2. Change the `SITE_URL` variable, without a slash at the end, and run the last CI workflow on `main` again.
3. Add the domain to Google Search Console and to Bing Webmaster Tools, and submit `/sitemap.xml` to both. Other search engines and AI assistants use the Bing index.
4. Check the home page and one category in the [Rich Results Test](https://search.google.com/test/rich-results).
5. Update the **Website** field of the GitHub repository and the address at the top of the README.

## Markdown for agents

The build writes each page as Markdown too, in an `index.md` next to its `index.html`. A program that sends `Accept: text/markdown` gets it at the address of the page, through a URL rewrite rule in Cloudflare. The rule belongs to the domain, so create it again if the domain changes. Open the domain, then **Rules > Overview > Create rule > URL Rewrite Rule**:

- **Name:** `Markdown for agents`
- **When incoming requests match**, as a custom filter expression: `any(http.request.headers["accept"][*] contains "text/markdown") and ends_with(http.request.uri.path, "/")`
- **Path**, rewrite to, dynamic: `concat(http.request.uri.path, "index.md")`
- **Query:** preserve

Cloudflare's own [Markdown for Agents](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/) needs a paid plan. To check the rule, `curl -H 'Accept: text/markdown' https://remotejobsfor.dev/pt/` must answer in Markdown, and without the header in HTML.

The `Link` header in `public/_headers` also points to the Markdown version, `llms.txt`, and the sitemap. A new kind of page needs its own entry there.

## What identifies a release

Every page has `<meta name="release">` with the commit it was built from. The deploy job ends by running `scripts/smoke.ts` against `SITE_URL`: it checks the three languages, a category, a redirect, the 404 page, the security headers, and that the release is the new one. If it fails, follow the [rollback runbook](rollback-runbook.md).

## Before merging

CI tests the built site on Wrangler, with the headers and routes Cloudflare uses. To see a branch on a real address first, run `pnpm build && pnpm exec wrangler preview`.
