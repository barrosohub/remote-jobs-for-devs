import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { registrationDate } from "./domain-age.ts";
import {
  hostOf,
  labelChanges,
  LABEL,
  reviewIssue,
  suggestedSite,
  type Author,
  type Issue,
  type Verdict,
} from "./issue-rules.ts";

/**
 * Checks one issue against the spam policy and closes it when it breaks a rule.
 * Usage: node scripts/check-issue.ts <number>. With DRY_RUN=true it only prints.
 */
const REPOSITORY = "barrosohub/remote-jobs-for-devs";
const RULES = `https://github.com/${REPOSITORY}/blob/main/CONTRIBUTING.md`;
/** Issues up to this one came before the policy, so a person decides. */
const LAST_BEFORE_POLICY = 41;
const TRUSTED = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);

const number = Number(process.argv[2]);
if (!Number.isInteger(number) || number < 1) {
  throw new Error("Usage: node scripts/check-issue.ts <number>");
}
const dryRun = process.env.DRY_RUN === "true";
const force = process.env.FORCE === "true";

interface ApiIssue {
  id: number;
  locked: boolean;
  number: number;
  title: string;
  body: string | null;
  state: string;
  created_at: string;
  author_association: string;
  user: { login: string; type: string };
  labels: { name: string }[];
  pull_request?: object;
}

async function github<T>(path: string, method = "GET", body?: object) {
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${process.env.GITHUB_TOKEN ?? ""}`,
      "user-agent": "issue-check",
    },
    ...(body && { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`${method} ${path}: HTTP ${response.status}`);
  }
  const text = await response.text();
  return (text === "" ? undefined : JSON.parse(text)) as T;
}

/**
 * Public posts of the author outside their own repositories and this one. It
 * goes without the token of the workflow: with it, GitHub leaves out most of
 * the posts in other repositories (3 of 37 in one case), without an error.
 */
async function searchPosts(author: string, days: number, term = "") {
  const since = new Date(Date.now() - days * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const query = `author:${author} -user:${author} -repo:${REPOSITORY} created:>=${since} ${term}`;
  const url = `https://api.github.com/search/issues?per_page=100&q=${encodeURIComponent(query)}`;
  for (const lastTry of [false, true]) {
    const response = await fetch(url, {
      headers: {
        accept: "application/vnd.github+json",
        "user-agent": "issue-check",
      },
      signal: AbortSignal.timeout(20_000),
    }).catch(() => undefined);
    if (!response) return undefined;
    if (response.ok) {
      const result = (await response.json()) as {
        total_count: number;
        incomplete_results: boolean;
        items: { repository_url: string }[];
      };
      return result.incomplete_results ? undefined : result;
    }
    console.warn(`Search for ${author}: HTTP ${response.status}`);
    // The public limit is counted per minute. GitHub also hides some accounts
    // from search, and then a person decides.
    if (lastTry || ![403, 429].includes(response.status)) break;
    await setTimeout(61_000);
  }
  return undefined;
}

async function readAuthor(issue: Issue): Promise<Author> {
  if (issue.bot) {
    return {
      createdAt: issue.createdAt,
      postsThisWeek: undefined,
      repositoriesWithSite: undefined,
    };
  }
  const site = suggestedSite(issue);
  const [user, week, ...matches] = await Promise.all([
    github<{ created_at: string }>(`/users/${issue.author}`),
    site && searchPosts(issue.author, 7),
    ...(site?.names ?? []).map((name) =>
      searchPosts(issue.author, 90, `"${name}"`),
    ),
  ]);
  const found = matches.filter((match) => match !== undefined);
  const repositories = new Set(
    found.flatMap(({ items }) => items.map((item) => item.repository_url)),
  );
  return {
    createdAt: user.created_at,
    postsThisWeek: week?.total_count,
    repositoriesWithSite:
      repositories.size > 0 ||
      (matches.length > 0 && found.length === matches.length)
        ? repositories.size
        : undefined,
  };
}

function toIssue(issue: ApiIssue): Issue {
  return {
    id: issue.id,
    number: issue.number,
    title: issue.title,
    body: issue.body ?? "",
    author: issue.user.login,
    bot: issue.user.type === "Bot",
    createdAt: issue.created_at,
    labels: issue.labels.map((label) => label.name),
  };
}

function comment({ outcome, reasons }: Verdict): string {
  const list = reasons.map((reason) => `- ${reason}`).join("\n");
  if (outcome === "spam") {
    return `Closed and locked under the [spam policy](${RULES}#spam-policy).\n\n${list}`;
  }
  const next =
    outcome === "duplicate"
      ? "Asking again does not change a decision."
      : `Read [the rules](${RULES}) before you open another issue.`;
  return `Closed automatically, without a review.\n\n${list}\n\n${next}`;
}

function decided(issue: ApiIssue): boolean {
  return issue.labels.some(
    ({ name }) => name === LABEL.accepted || name === LABEL.refused,
  );
}

async function act(verdict: Verdict): Promise<void> {
  const path = `/repos/${REPOSITORY}/issues/${number}`;
  // A search retry can take a minute. Never apply a stale result over an edit.
  const latest = await github<ApiIssue>(path);
  if (
    decided(latest) ||
    latest.body !== current.body ||
    latest.title !== current.title ||
    latest.state !== current.state ||
    latest.locked !== current.locked
  ) {
    console.log(`#${number}: changed during review, skipping`);
    return;
  }
  const labels = latest.labels.map(({ name }) => name);
  const { add, remove } = labelChanges(labels, verdict.labels);
  if (add.length) await github(`${path}/labels`, "POST", { labels: add });
  for (const name of remove) {
    await github(`${path}/labels/${encodeURIComponent(name)}`, "DELETE");
  }
  if (verdict.outcome === "ok") return;
  const alreadyClosed =
    current.state === "closed" &&
    (labels.includes(verdict.outcome) ||
      verdict.labels.some(
        (name) => name.startsWith("closed:") && labels.includes(name),
      ));
  if (!alreadyClosed && !current.locked) {
    await github(`${path}/comments`, "POST", { body: comment(verdict) });
  }
  if (current.state === "open") {
    await github(path, "PATCH", {
      state: "closed",
      ...(verdict.duplicateOf
        ? { state_reason: "duplicate", duplicate_issue_id: verdict.duplicateOf }
        : { state_reason: "not_planned" }),
    });
  }
  if (verdict.outcome === "spam" && !current.locked) {
    await github(`${path}/lock`, "PUT", { lock_reason: "spam" });
  }
}

const listedHosts = globSync("data/platforms/*.json", {
  cwd: join(import.meta.dirname, ".."),
}).map((file) => {
  const content = readFileSync(join(import.meta.dirname, "..", file), "utf8");
  return hostOf((JSON.parse(content) as { url: string }).url);
});

const current = await github<ApiIssue>(`/repos/${REPOSITORY}/issues/${number}`);
const skip =
  current.pull_request !== undefined ||
  current.user.login === "github-actions[bot]" ||
  TRUSTED.has(current.author_association) ||
  (!dryRun && decided(current)) ||
  (!force && (current.state !== "open" || number <= LAST_BEFORE_POLICY));
if (skip) {
  console.log(`#${number}: the policy does not apply`);
} else {
  const earlier: Issue[] = [];
  for (let page = 1; ; page++) {
    const batch = await github<ApiIssue[]>(
      `/repos/${REPOSITORY}/issues?state=all&per_page=100&page=${page}`,
    );
    earlier.push(
      ...batch
        .filter((other) => !other.pull_request && other.number < number)
        .map(toIssue),
    );
    if (batch.length < 100) break;
  }
  const issue = toIssue(current);
  const host = suggestedSite(issue)?.host;
  const [author, domainSince] = await Promise.all([
    readAuthor(issue),
    host && !issue.bot ? registrationDate(host) : undefined,
  ]);
  const verdict = reviewIssue(issue, {
    author,
    domainSince,
    earlier,
    listedHosts,
  });
  console.log(`#${number}:`, JSON.stringify(verdict, null, 2));
  if (!dryRun) await act(verdict);
}
