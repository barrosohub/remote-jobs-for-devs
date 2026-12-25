import { appendFile, writeFile } from "node:fs/promises";
import { readPlatforms } from "./platforms.ts";

/**
 * Requests every link in data/platforms and writes a Markdown report. Used by
 * the monthly workflow, which opens an issue when something looks broken.
 */
const TIMEOUT_MS = 20_000;
const CONCURRENCY = 6;
/** The site is up but refuses automated requests, so a person has to look. */
const REFUSED = new Set([401, 403, 405, 406, 429, 503, 999]);

type Outcome = "ok" | "moved" | "broken" | "manual";

interface Link {
  name: string;
  url: string;
}

interface Result extends Link {
  outcome: Outcome;
  detail: string;
}

function host(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}

async function request({ name, url }: Link): Promise<Result> {
  try {
    const response = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; LinkCheck/1.0)" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    await response.body?.cancel();
    const { status } = response;
    if (REFUSED.has(status)) {
      return { name, url, outcome: "manual", detail: `HTTP ${status}` };
    }
    if (!response.ok) {
      return { name, url, outcome: "broken", detail: `HTTP ${status}` };
    }
    return host(response.url) === host(url)
      ? { name, url, outcome: "ok", detail: "" }
      : { name, url, outcome: "moved", detail: `now ${response.url}` };
  } catch (error) {
    const cause = error instanceof Error ? (error.cause ?? error) : error;
    return { name, url, outcome: "broken", detail: String(cause) };
  }
}

/** A single failure is often a hiccup, so a broken link gets a second try. */
async function check(link: Link): Promise<Result> {
  const first = await request(link);
  return first.outcome === "broken" ? request(link) : first;
}

function section(title: string, results: readonly Result[]): string[] {
  if (results.length === 0) return [];
  const lines = results.map(({ name, url, detail }) =>
    [`- [ ] **${name}**: <${url}>`, detail].filter(Boolean).join(" — "),
  );
  return [`## ${title}`, "", ...lines, ""];
}

const queue: Link[] = [];
const results: Result[] = [];
for (const { manualLinkCheck, name, openTo, url } of await readPlatforms()) {
  const urls = new Set([
    url,
    ...(openTo.scope === "unconfirmed" ? [] : [openTo.sourceUrl]),
  ]);
  for (const link of urls) {
    if (manualLinkCheck) {
      results.push({ name, url: link, outcome: "manual", detail: "" });
    } else {
      queue.push({ name, url: link });
    }
  }
}

await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (let link = queue.shift(); link; link = queue.shift()) {
      results.push(await check(link));
    }
  }),
);

const by = (outcome: Outcome): Result[] =>
  results
    .filter((result) => result.outcome === outcome)
    .sort((a, b) => a.name.localeCompare(b.name));
const attention = by("broken").length + by("moved").length;
const report = [
  ...section("Broken", by("broken")),
  ...section("Moved to another site", by("moved")),
  ...section(
    "Check by hand (the site refuses automated requests)",
    by("manual"),
  ),
].join("\n");

console.log(report);
console.log(`${by("ok").length} links are fine, ${attention} need attention`);
const [reportPath] = process.argv.slice(2);
if (reportPath) await writeFile(reportPath, report);
if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, `attention=${attention}\n`);
}
