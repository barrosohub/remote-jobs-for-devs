# Rollback runbook

The repository owner decides on a rollback and runs it. The site is static and keeps no data, so going back never loses anything.

## When

Roll back first and investigate later when the smoke test fails after a deploy, or when the list does not load, is wrong for many platforms, or links to the wrong places.

## How

1. In Cloudflare, open the Worker `remote-jobs-for-devs`, then **Deployments**, choose the previous version, and select **Rollback**. From a terminal that is logged in to Cloudflare, `pnpm exec wrangler rollback` does the same.
2. Check the result with the commit of the version you went back to:

   ```sh
   node scripts/smoke.ts <site URL> <commit>
   ```

3. Revert the bad commit on `main`. Without this, the next merge deploys the problem again.

## Exercise

Run steps 1 and 2 once after the first deploy that has a previous version to go back to, then deploy the latest version again. Write the date here:

- Not exercised yet: there is no deployment.
