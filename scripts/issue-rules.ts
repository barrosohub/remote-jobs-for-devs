/**
 * The spam policy of CONTRIBUTING.md as code. It decides from facts it is given,
 * so it needs no network; scripts/check-issue.ts collects them and acts.
 */
const DAY_MS = 86_400_000;
const EVERY_DAYS = 30;
/** One site promoted by one account in this many other repositories. */
const CAMPAIGN_REPOSITORIES = 3;
/** Issues and pull requests opened in other people's repositories in a week. */
const MASS_POSTS = 100;
/** An account and a domain must both be older than this. */
const MINIMUM_AGE_DAYS = 365;

const SHORTENERS = new Set(
  "bit.ly buff.ly cutt.ly dub.co dub.sh goo.gl is.gd lnkd.in ow.ly rb.gy rebrand.ly shorturl.at t.co t.ly tinyurl.com".split(
    " ",
  ),
);
const TRACKING =
  /^(utm_.*|ref|referral|referrer|via|aff|affiliate|partner|coupon)$/i;

export const FIELD = {
  name: "Name of the platform",
  url: "Link to its jobs or sign-up page",
  openings: "Three developer openings from different companies",
  scope: "Who can apply?",
  source: "Link to the page that shows who can apply",
  cost: "What does a candidate pay?",
  prices: "Link to its prices for candidates",
  privacy: "Link to its privacy policy",
  terms: "Link to its terms",
  contact: "How can people contact it?",
  reason: "How did you find it, and why is it useful to developers?",
  declaration: "Declaration",
} as const;
const DECLARATIONS = 4;
export const OTHER_FORMS = [
  "What is wrong, and what is right?",
  "What happened, or what would you change?",
];

export interface Issue {
  number: number;
  title: string;
  body: string;
  author: string;
  createdAt: string;
  labels: string[];
}

export interface Author {
  createdAt: string;
  /** Undefined when GitHub does not let the account be searched. */
  postsThisWeek: number | undefined;
  /** Other repositories where the account posted the same site. */
  repositoriesWithSite: number | undefined;
}

export interface Facts {
  author: Author;
  /** When the suggested domain was registered, if the registry answered. */
  domainSince: string | undefined;
  earlier: readonly Issue[];
  listedHosts: readonly string[];
}

export interface Verdict {
  outcome: "ok" | "invalid" | "duplicate" | "spam";
  reasons: string[];
  /** What a person has to look at, although nothing broke a rule. */
  labels: ("check-author" | "check-domain")[];
}

type Fields = ReadonlyMap<string, string>;

/** Reads the "### Label" sections that GitHub writes from an issue form. */
export function parseForm(body: string): Fields {
  const fields = new Map<string, string>();
  for (const section of `\n${body.replaceAll("\r", "")}`
    .split(/\n### /)
    .slice(1)) {
    const [label = "", ...lines] = section.split("\n");
    const value = lines.join("\n").trim();
    fields.set(label.trim(), value === "_No response_" ? "" : value);
  }
  return fields;
}

function parseLink(text: string): URL | undefined {
  const url = URL.canParse(text.trim()) ? new URL(text.trim()) : undefined;
  return url?.protocol === "https:" && url.hostname.includes(".")
    ? url
    : undefined;
}

export function hostOf(url: string | URL): string {
  return new URL(url).hostname.replace(/^www\./, "");
}

function linksIn(text: string): URL[] {
  return (text.match(/https:\/\/[^\s<>()[\]"'`]+/g) ?? [])
    .map(parseLink)
    .filter((link) => link !== undefined);
}

function sameSite(a: string, b: string): boolean {
  return a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`);
}

function isSuggestion(issue: Issue, fields: Fields): boolean {
  if (fields.has(FIELD.name)) return true;
  if (OTHER_FORMS.some((label) => fields.has(label))) return false;
  return /^\W*(add|suggest|submit|include|list)/i.test(issue.title);
}

/** The site an issue suggests: how to search for it, and its address. */
export function suggestedSite(
  issue: Issue,
): { host: string | undefined; names: string[] } | undefined {
  const fields = parseForm(issue.body);
  if (!isSuggestion(issue, fields)) return undefined;
  const link =
    parseLink(fields.get(FIELD.url) ?? "") ??
    linksIn(issue.body).find(
      (url) => !/(^|\.)(github\.com|remotejobsfor\.dev)$/.test(url.hostname),
    );
  const host = link && hostOf(link);
  const name = (fields.get(FIELD.name) ?? "").replace(/["\\\n]/g, " ").trim();
  // A very short name would match unrelated posts of the same account.
  const names = [host, name.length >= 5 ? name : undefined].filter(
    (value) => value !== undefined,
  );
  return { host, names };
}

function formProblems(fields: Fields): string[] {
  const problems: string[] = [];
  const value = (label: string): string => fields.get(label) ?? "";
  const links: string[] = [FIELD.url, FIELD.source, FIELD.privacy];
  if (value(FIELD.cost).includes("cost money")) links.push(FIELD.prices);
  if (value(FIELD.terms) !== "") links.push(FIELD.terms);
  for (const label of links) {
    if (!parseLink(value(label))) {
      problems.push(`"${label}" needs one full \`https://\` link.`);
    }
  }
  for (const label of [FIELD.name, FIELD.scope, FIELD.cost, FIELD.contact]) {
    if (value(label) === "") problems.push(`"${label}" is empty.`);
  }
  const openings = new Set(
    linksIn(value(FIELD.openings)).map((link) => link.href),
  );
  if (openings.size < 3) {
    problems.push(`"${FIELD.openings}" needs three different links.`);
  }
  if (value(FIELD.reason).length < 40) {
    problems.push(`"${FIELD.reason}" needs a real answer.`);
  }
  const ticked = value(FIELD.declaration).match(/^- \[x\] /gim) ?? [];
  if (ticked.length < DECLARATIONS) {
    problems.push("Every line of the declaration must be true and ticked.");
  }
  const all = [...fields.values()].flatMap(linksIn);
  if (all.some((link) => SHORTENERS.has(hostOf(link)))) {
    problems.push("Shortened links are not accepted.");
  }
  const target = parseLink(value(FIELD.url));
  if (target && [...target.searchParams.keys()].some((k) => TRACKING.test(k))) {
    problems.push("The link to the platform has a tracking or referral code.");
  }
  return problems;
}

function days(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / DAY_MS;
}

export function reviewIssue(
  issue: Issue,
  { author, domainSince, earlier, listedHosts }: Facts,
): Verdict {
  const fields = parseForm(issue.body);
  const site = suggestedSite(issue);
  const posts = author.postsThisWeek;
  const campaign = author.repositoriesWithSite;
  const labels: Verdict["labels"] = [];
  if (site && (posts === undefined || campaign !== 0)) {
    labels.push("check-author");
  }
  if (site && domainSince === undefined) labels.push("check-domain");
  const verdict = (
    outcome: Verdict["outcome"],
    reasons: string[],
  ): Verdict => ({ outcome, reasons, labels: outcome === "ok" ? labels : [] });

  const byAuthor = earlier.filter((other) => other.author === issue.author);
  const spam: string[] = [];
  if (byAuthor.some((other) => other.labels.includes("spam"))) {
    spam.push("This account already sent spam to this project.");
  }
  if (site && campaign !== undefined && campaign >= CAMPAIGN_REPOSITORIES) {
    spam.push(
      `This account promoted the same platform in ${campaign} other repositories in the last 90 days.`,
    );
  }
  if (site && posts !== undefined && posts >= MASS_POSTS) {
    spam.push(
      `This account opened ${posts} issues and pull requests in other people's repositories in the last 7 days.`,
    );
  }
  if (spam.length > 0) return verdict("spam", spam);

  if (days(author.createdAt, issue.createdAt) <= MINIMUM_AGE_DAYS) {
    return verdict("invalid", [
      `Only accounts more than one year old can open issues here, without exceptions. This one was created on ${author.createdAt.slice(0, 10)}.`,
    ]);
  }

  if (!fields.has(FIELD.name)) {
    return OTHER_FORMS.some((label) => fields.get(label))
      ? verdict("ok", [])
      : verdict("invalid", ["It was not sent through one of the forms."]);
  }

  const host = site?.host;
  if (host && listedHosts.some((listed) => sameSite(listed, host))) {
    return verdict("duplicate", ["This platform is already on the list."]);
  }
  // An issue closed for its form, or as spam, never got a review.
  const reviewed = earlier.filter(
    ({ labels }) => !labels.includes("invalid") && !labels.includes("spam"),
  );
  const same = reviewed.find((other) => {
    const otherHost = suggestedSite(other)?.host;
    return host && otherHost && sameSite(otherHost, host);
  });
  if (same) {
    return verdict("duplicate", [
      `This platform was already suggested in #${same.number}.`,
    ]);
  }

  const problems = formProblems(fields);
  if (domainSince && days(domainSince, issue.createdAt) <= MINIMUM_AGE_DAYS) {
    problems.push(
      `The domain was registered on ${domainSince.slice(0, 10)}. It must be more than one year old, without exceptions.`,
    );
  }
  const recent = reviewed.some(
    (other) =>
      other.author === issue.author &&
      suggestedSite(other) !== undefined &&
      days(other.createdAt, issue.createdAt) < EVERY_DAYS,
  );
  if (recent) {
    problems.push(
      `Each person can suggest one platform every ${EVERY_DAYS} days.`,
    );
  }
  return verdict(problems.length > 0 ? "invalid" : "ok", problems);
}
