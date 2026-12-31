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
/** The answer to "cost" that needs neither prices nor terms. */
export const FREE = "Nothing";
export const DECLARATIONS = [
  "I do not own, work for, represent, or promote this platform, and I gain nothing if it is listed.",
  "I am a person and I wrote this myself. No bot or agent sent it.",
  "I searched the list and the issues, and nobody has suggested this platform.",
  "I read the spam policy.",
];
export const OTHER_FORMS = [
  "What is wrong, and what is right?",
  "What happened, or what would you change?",
] as const;

/** Every label of an issue: its type, why it was closed, what to check, and the decision. */
export const LABEL = {
  platform: "type: platform",
  correction: "type: correction",
  site: "type: site",
  spam: "closed: spam",
  duplicate: "closed: duplicate",
  incomplete: "closed: incomplete",
  newAccount: "closed: new account",
  newDomain: "closed: new domain",
  tooSoon: "closed: too soon",
  checkAuthor: "check: author",
  checkDomain: "check: domain",
  accepted: "decision: accepted",
  refused: "decision: refused",
} as const;
type Label = (typeof LABEL)[keyof typeof LABEL];

/** An issue with one of these never got a review, unless a person decided on it. */
const WITHOUT_REVIEW: ReadonlySet<string> = new Set([
  LABEL.spam,
  LABEL.incomplete,
  LABEL.newAccount,
  LABEL.newDomain,
  LABEL.tooSoon,
]);
const DECISIONS: ReadonlySet<string> = new Set([LABEL.accepted, LABEL.refused]);

/**
 * What a new check can take away. Spam stays: the posts that proved it leave
 * the search after 90 days, and the next check of the author needs the label.
 */
const REMOVABLE: ReadonlySet<string> = new Set(
  Object.values(LABEL).filter(
    (name) => !DECISIONS.has(name) && name !== LABEL.spam,
  ),
);

/** A person decided, so the workflow leaves the issue alone. */
export function isDecided(labels: readonly string[]): boolean {
  return labels.some((label) => DECISIONS.has(label));
}

export function labelChanges(
  current: readonly string[],
  desired: readonly Label[],
): { add: Label[]; remove: string[] } {
  const wanted = new Set<string>(desired);
  return {
    add: desired.filter((name) => !current.includes(name)),
    remove: current.filter((name) => REMOVABLE.has(name) && !wanted.has(name)),
  };
}

export interface Issue {
  number: number;
  /** What the API of GitHub asks for to link a duplicate. */
  id: number;
  title: string;
  body: string;
  author: string;
  createdAt: string;
  labels: string[];
}

export interface Author {
  createdAt: string;
  postsThisWeek: Count;
  /** Other repositories where the account posted the same site. */
  repositoriesWithSite: Count;
}

/** What GitHub search found. It is proof even when the search is not complete. */
export interface Count {
  found: number;
  complete: boolean;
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
  labels: Label[];
  /** The `id` of the earlier issue. A platform on the list has none. */
  duplicateId?: number;
}

interface Problem {
  label: Label;
  reason: string;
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
  return (text.match(/https?:\/\/[^\s<>()[\]"'`]+/gi) ?? [])
    .filter((link) => URL.canParse(link))
    .map((link) => new URL(link));
}

function secureLinksIn(text: string): URL[] {
  return linksIn(text)
    .map((link) => parseLink(link.href))
    .filter((link) => link !== undefined);
}

function sameSite(a: string, b: string): boolean {
  return a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`);
}

function isSuggestion(issue: Issue, fields: Fields): boolean {
  if (fields.has(FIELD.name) || fields.has(FIELD.url)) return true;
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
    secureLinksIn(issue.body).find(
      (url) => !/(^|\.)(github\.com|remotejobsfor\.dev)$/.test(url.hostname),
    );
  const host = link && hostOf(link);
  const name = (fields.get(FIELD.name) ?? "").replace(/["\\\n]/g, " ").trim();
  // A very short name would match unrelated posts of the same account.
  const names = [host, name.length >= 5 ? name : undefined].filter(
    (value) => value !== undefined,
  );
  return { host, names: [...new Set(names)] };
}

function typeOf(issue: Issue, fields: Fields): Label[] {
  if (isSuggestion(issue, fields)) return [LABEL.platform];
  if (fields.has(OTHER_FORMS[0])) return [LABEL.correction];
  return fields.has(OTHER_FORMS[1]) ? [LABEL.site] : [];
}

function wasReviewed({ labels }: Issue): boolean {
  return (
    isDecided(labels) || !labels.some((label) => WITHOUT_REVIEW.has(label))
  );
}

function formProblems(body: string, fields: Fields): string[] {
  const problems: string[] = [];
  const value = (label: string): string => fields.get(label) ?? "";
  const links: string[] = [FIELD.url, FIELD.source, FIELD.privacy];
  const cost = value(FIELD.cost);
  const paid = cost !== "" && cost !== FREE;
  if (paid) links.push(FIELD.prices);
  if (paid || value(FIELD.terms) !== "") links.push(FIELD.terms);
  for (const label of links) {
    if (!parseLink(value(label))) {
      problems.push(`"${label}" needs one full \`https://\` link.`);
    }
  }
  for (const label of [FIELD.name, FIELD.scope, FIELD.cost, FIELD.contact]) {
    if (value(label) === "") problems.push(`"${label}" is empty.`);
  }
  const openings = new Set(
    secureLinksIn(value(FIELD.openings)).map((link) => link.href),
  );
  if (openings.size < 3) {
    problems.push(`"${FIELD.openings}" needs three different links.`);
  }
  if (value(FIELD.reason).length < 40) {
    problems.push(`"${FIELD.reason}" needs a real answer.`);
  }
  const ticked = value(FIELD.declaration)
    .split("\n")
    .filter((line) => /^- \[x\] /i.test(line))
    .map((line) => line.slice(6).trim());
  if (!DECLARATIONS.every((line) => ticked.includes(line))) {
    problems.push("Every line of the declaration must be true and ticked.");
  }
  // The whole text, because a link can also be outside the answers.
  const all = linksIn(body);
  if (all.some((link) => SHORTENERS.has(hostOf(link)))) {
    problems.push("Shortened links are not accepted.");
  }
  if (
    all.some((link) =>
      [...link.searchParams.keys()].some((k) => TRACKING.test(k)),
    )
  ) {
    problems.push("A link has a tracking or referral code.");
  }
  return problems;
}

function days(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / DAY_MS;
}

/** The minimum age of an account and of a domain. */
export function isOldEnough(since: string, now: string): boolean {
  return days(since, now) > MINIMUM_AGE_DAYS;
}

export function reviewIssue(
  issue: Issue,
  { author, domainSince, earlier, listedHosts }: Facts,
): Verdict {
  const fields = parseForm(issue.body);
  const site = suggestedSite(issue);
  const posts = author.postsThisWeek;
  const campaign = author.repositoriesWithSite;
  const type = typeOf(issue, fields);
  const close = (
    outcome: Exclude<Verdict["outcome"], "ok">,
    problems: readonly Problem[],
  ): Verdict => ({
    outcome,
    reasons: problems.map(({ reason }) => reason),
    labels: [...type, ...new Set(problems.map(({ label }) => label))],
  });
  const accept = (): Verdict => {
    const labels = [...type];
    if (site && !(posts.complete && campaign.complete && !campaign.found)) {
      labels.push(LABEL.checkAuthor);
    }
    if (site && domainSince === undefined) labels.push(LABEL.checkDomain);
    return { outcome: "ok", reasons: [], labels };
  };

  const byAuthor = earlier.filter((other) => other.author === issue.author);
  const spam: string[] = [];
  if (byAuthor.some((other) => other.labels.includes(LABEL.spam))) {
    spam.push("This account already sent spam to this project.");
  }
  if (site && campaign.found >= CAMPAIGN_REPOSITORIES) {
    spam.push(
      `This account mentioned the platform in at least ${campaign.found} other repositories in the last 90 days.`,
    );
  }
  if (site && posts.found >= MASS_POSTS) {
    spam.push(
      `This account opened ${posts.found} issues and pull requests in other people's repositories in the last 7 days.`,
    );
  }
  if (spam.length > 0) {
    return close(
      "spam",
      spam.map((reason) => ({ label: LABEL.spam, reason })),
    );
  }

  if (!isOldEnough(author.createdAt, issue.createdAt)) {
    return close("invalid", [
      {
        label: LABEL.newAccount,
        reason: `Only accounts more than one year old can open issues here, without exceptions. This one was created on ${author.createdAt.slice(0, 10)}.`,
      },
    ]);
  }

  if (!fields.has(FIELD.name)) {
    return !site && OTHER_FORMS.some((label) => fields.get(label))
      ? accept()
      : close("invalid", [
          {
            label: LABEL.incomplete,
            reason: "It was not sent through one of the forms.",
          },
        ]);
  }

  const host = site?.host;
  if (host && listedHosts.some((listed) => sameSite(listed, host))) {
    return close("duplicate", [
      {
        label: LABEL.duplicate,
        reason: "This platform is already on the list.",
      },
    ]);
  }
  const reviewed = earlier.filter(wasReviewed);
  const same = reviewed.find((other) => {
    const otherHost = suggestedSite(other)?.host;
    return host && otherHost && sameSite(otherHost, host);
  });
  if (same) {
    return {
      ...close("duplicate", [
        {
          label: LABEL.duplicate,
          reason: `This platform was already suggested in #${same.number}.`,
        },
      ]),
      duplicateId: same.id,
    };
  }

  const problems: Problem[] = formProblems(issue.body, fields).map(
    (reason) => ({
      label: LABEL.incomplete,
      reason,
    }),
  );
  if (domainSince && !isOldEnough(domainSince, issue.createdAt)) {
    problems.push({
      label: LABEL.newDomain,
      reason: `The domain was registered on ${domainSince.slice(0, 10)}. It must be more than one year old, without exceptions.`,
    });
  }
  const recent = reviewed.some(
    (other) =>
      other.author === issue.author &&
      suggestedSite(other) !== undefined &&
      days(other.createdAt, issue.createdAt) < EVERY_DAYS,
  );
  if (recent) {
    problems.push({
      label: LABEL.tooSoon,
      reason: `Each person can suggest one platform every ${EVERY_DAYS} days.`,
    });
  }
  return problems.length > 0 ? close("invalid", problems) : accept();
}
