import { execFileSync } from "node:child_process";
import { setTimeout } from "node:timers/promises";
import { registrationDate } from "./domain-age.ts";
import { hostOf, isOldEnough } from "./issue-rules.ts";
import { readPlatforms, root } from "./platforms.ts";

/**
 * Refuses a new platform when its domain is not old enough. The workflow that
 * checks issues does not see platforms added straight to data/platforms.
 * Usage: node scripts/check-domains.ts [commit]. It asks the registry only about
 * the sites that the commit does not have, and compares with origin/main if none
 * is given.
 */
const [base = "origin/main"] = process.argv.slice(2);

function git(...args: string[]): string {
  return execFileSync("git", args, {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
}

function hostIn(commit: string, file: string): string | undefined {
  try {
    const content = git("show", `${commit}:${file}`);
    return hostOf((JSON.parse(content) as { url: string }).url);
  } catch {
    return undefined;
  }
}

// Without this, a commit that is not in the clone would make every platform new.
const commit = git("rev-parse", "--verify", `${base}^{commit}`).trim();
const today = new Date().toISOString();
const refused: string[] = [];
let checked = 0;
for (const { name, slug, url } of await readPlatforms()) {
  const file = `data/platforms/${slug}.json`;
  const host = hostOf(url);
  if (host === hostIn(commit, file)) continue;
  checked += 1;
  let since = await registrationDate(host);
  if (since === undefined) {
    await setTimeout(2_000);
    since = await registrationDate(host);
  }
  if (since === undefined) {
    // GitHub shows this line on the pull request.
    console.log(
      `::warning file=${file}::The registry did not say when ${host} was registered. Look it up before you merge: it must be more than one year ago.`,
    );
  } else if (isOldEnough(since, today)) {
    console.log(`${name}: ${host} was registered on ${since.slice(0, 10)}`);
  } else {
    refused.push(
      `${file}: ${host} was registered on ${since.slice(0, 10)}. It must be more than one year old, without exceptions.`,
    );
  }
}
if (refused.length > 0) throw new Error(`\n${refused.join("\n")}`);
console.log(`${checked} new sites checked`);
