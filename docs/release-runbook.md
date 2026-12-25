# Release runbook

The repository owner owns releases. Every merge to `main` that passes CI is deployed to Cloudflare Workers by the `deploy` job in `.github/workflows/ci.yml`. Nobody deploys from a laptop, except to recover from a failure.

## First deploy

The `deploy` job is skipped until `CLOUDFLARE_ACCOUNT_ID` exists.

1. In GitHub, open **Settings > Actions > General** and allow actions. While they are off, neither CI nor the monthly link check runs.
2. In Cloudflare, create an API token from the **Edit Cloudflare Workers** template, limited to one account.
3. In GitHub, open **Settings > Secrets and variables > Actions** and add:

   | Kind     | Name                    | Value                                                       |
   | -------- | ----------------------- | ----------------------------------------------------------- |
   | Secret   | `CLOUDFLARE_API_TOKEN`  | The token from step 2                                       |
   | Variable | `CLOUDFLARE_ACCOUNT_ID` | The account ID from the Cloudflare dashboard                |
   | Variable | `SITE_URL`              | `https://remote-jobs-for-devs.<your subdomain>.workers.dev` |
   | Variable | `CF_ANALYTICS_TOKEN`    | Optional: the Web Analytics site token, a public value      |

4. Merge to `main`, or run the last CI workflow on `main` again.

## Moving to the final domain

Until then the pages carry `noindex`, so search engines do not learn the temporary address.

1. Add the domain to the Worker in Cloudflare, under **Settings > Domains & Routes**.
2. Change the `SITE_URL` variable to the new address, without a slash at the end, and add `ALLOW_INDEXING` with the value `true`.
3. Run the last CI workflow on `main` again.
4. Add the domain to Google Search Console and to Bing Webmaster Tools, and submit `/sitemap.xml` to both. Other search engines and AI assistants use the Bing index.
5. Check the home page and one category in the [Rich Results Test](https://search.google.com/test/rich-results).
6. Put the address in the **Website** field of the GitHub repository and at the top of the README. Developers already link to the repository, so this is the first link the site gets.

## What identifies a release

Every page has `<meta name="release">` with the commit it was built from. The deploy job ends by running `scripts/smoke.ts` against `SITE_URL`: it checks the three languages, a category, the 404 page, the security headers, and that the release is the new one. If it fails, follow the [rollback runbook](rollback-runbook.md).

## Before merging

CI tests the built site on Wrangler, with the headers and routes Cloudflare uses. To see a branch on a real address first, run `pnpm build && pnpm exec wrangler preview`.
