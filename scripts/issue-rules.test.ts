import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { form } from "./issue-form.fixture.ts";
import {
  DECLARATIONS,
  FIELD,
  FREE,
  LABEL,
  OTHER_FORMS,
  labelChanges,
  reviewIssue,
  type Facts,
  type Issue,
} from "./issue-rules.ts";

function issue(changes: Partial<Issue> = {}): Issue {
  return {
    id: 5000,
    number: 50,
    title: "Add Example Jobs",
    body: form(),
    author: "ana",
    createdAt: "2027-02-01T00:00:00Z",
    labels: [],
    ...changes,
  };
}

const facts: Facts = {
  author: {
    createdAt: "2020-01-01T00:00:00Z",
    postsThisWeek: { found: 2, complete: true },
    repositoriesWithSite: { found: 0, complete: true },
  },
  domainSince: "2019-05-01T00:00:00Z",
  earlier: [],
  listedHosts: ["remoteok.com"],
};

const promoter = {
  ...facts.author,
  repositoriesWithSite: { found: 3, complete: false },
};

describe("reviewIssue", () => {
  it("accepts a complete suggestion", () => {
    expect(reviewIssue(issue(), facts)).toEqual({
      outcome: "ok",
      reasons: [],
      labels: [LABEL.platform],
    });
  });

  it("accepts it with Windows line endings", () => {
    const body = form().replaceAll("\n", "\r\n");
    expect(reviewIssue(issue({ body }), facts).outcome).toBe("ok");
  });

  it.each([
    [FIELD.url, "example.com"],
    [FIELD.url, "http://example.com"],
    [FIELD.url, "https://example.com/?ref=ana"],
    [FIELD.source, "_No response_"],
    [FIELD.contact, "_No response_"],
    [FIELD.openings, "https://example.com/jobs/1\nhttps://example.com/jobs/1"],
    [FIELD.openings, "https://bit.ly/1 https://bit.ly/2 https://bit.ly/3"],
    [FIELD.privacy, "https://example.com/privacy?ref=ana"],
    [FIELD.declaration, "- [x] One\n- [x] Two\n- [x] Three\n- [x] Four"],
    [FIELD.reason, "Good site"],
    [FIELD.declaration, "- [ ] One\n- [x] Two\n- [x] Three\n- [x] Four"],
  ])("closes a suggestion with a wrong answer: %s = %s", (label, value) => {
    const verdict = reviewIssue(
      issue({ body: form({ [label]: value }) }),
      facts,
    );
    expect(verdict.outcome).toBe("invalid");
    expect(verdict.reasons).toHaveLength(1);
  });

  it.each([
    ["2026-02-01T00:00:00Z", "invalid"],
    ["2026-01-31T00:00:00Z", "ok"],
  ])("needs a domain of more than one year: %s", (domainSince, outcome) => {
    expect(reviewIssue(issue(), { ...facts, domainSince }).outcome).toBe(
      outcome,
    );
  });

  it.each([
    "Some features or jobs cost money",
    "Searching or applying costs money",
  ])("requires both prices and terms for %s", (cost) => {
    const body = form({ [FIELD.cost]: cost });
    expect(reviewIssue(issue({ body }), facts).reasons).toHaveLength(2);
    const complete = form({
      [FIELD.cost]: cost,
      [FIELD.prices]: "https://example.com/pricing",
      [FIELD.terms]: "https://example.com/terms",
    });
    expect(reviewIssue(issue({ body: complete }), facts).outcome).toBe("ok");
  });

  it("asks a person when a fact is missing", () => {
    const author = {
      ...facts.author,
      postsThisWeek: { found: 0, complete: false },
    };
    expect(
      reviewIssue(issue(), { ...facts, author, domainSince: undefined }).labels,
    ).toEqual([LABEL.platform, LABEL.checkAuthor, LABEL.checkDomain]);
  });

  it("asks a person when the platform was posted elsewhere, below the limit", () => {
    const author = {
      ...facts.author,
      repositoriesWithSite: { found: 2, complete: true },
    };
    expect(reviewIssue(issue(), { ...facts, author })).toMatchObject({
      outcome: "ok",
      labels: [LABEL.platform, LABEL.checkAuthor],
    });
  });

  it.each([
    ["the main link", form({ [FIELD.url]: "HTTPS://example.com/?ref=ana" })],
    [
      "another answer",
      form({ [FIELD.contact]: "http://example.com/?via=ana" }),
    ],
    ["text before the answers", `https://a.dev/?utm_source=x\n\n${form()}`],
    ["a repeated answer", `### ${FIELD.name}\n\nhttps://bit.ly/x\n\n${form()}`],
  ])("finds a tracking or short link in %s", (_, body) => {
    expect(reviewIssue(issue({ body }), facts).outcome).toBe("invalid");
  });

  it("needs the declaration of the form, not any four lines", () => {
    const declaration = "- [x] a\n- [x] b\n- [x] c\n- [x] d";
    const body = form({ [FIELD.declaration]: declaration });
    expect(reviewIssue(issue({ body }), facts).outcome).toBe("invalid");
  });

  it.each([
    ["a complete suggestion", form()],
    ["a correction", `### ${OTHER_FORMS[0]}\n\nThe price changed.`],
  ])("closes %s from an account of one year or less", (_, body) => {
    const review = (createdAt: string): string =>
      reviewIssue(issue({ body }), {
        ...facts,
        author: { ...facts.author, createdAt },
      }).outcome;
    expect(review("2026-02-01T00:00:00Z")).toBe("invalid");
    expect(review("2026-01-31T00:00:00Z")).toBe("ok");
  });

  it("closes a platform that is on the list", () => {
    const listedHosts = ["jobs.example.com", "example.com"];
    expect(reviewIssue(issue(), { ...facts, listedHosts }).outcome).toBe(
      "duplicate",
    );
    expect(
      reviewIssue(issue(), { ...facts, listedHosts: ["myexample.com"] })
        .outcome,
    ).toBe("ok");
  });

  it("closes a platform that was suggested before", () => {
    const other = issue({ id: 4500, number: 45, author: "rui" });
    expect(reviewIssue(issue(), { ...facts, earlier: [other] })).toMatchObject({
      outcome: "duplicate",
      reasons: ["This platform was already suggested in #45."],
      duplicateId: 4500,
    });
  });

  it("lets a suggestion return after one that got no review", () => {
    for (const label of [LABEL.incomplete, LABEL.spam, LABEL.newDomain]) {
      const other = issue({ number: 45, author: "rui", labels: [label] });
      expect(reviewIssue(issue(), { ...facts, earlier: [other] }).outcome).toBe(
        "ok",
      );
    }
  });

  it("does not reopen a decision about a platform that came as spam", () => {
    const labels = [LABEL.spam, LABEL.refused];
    const earlier = [issue({ number: 45, author: "rui", labels })];
    expect(reviewIssue(issue(), { ...facts, earlier }).outcome).toBe(
      "duplicate",
    );
  });

  it("labels every reason once, after the type", () => {
    const body = form({ [FIELD.url]: "example.com", [FIELD.cost]: "" });
    const incomplete = reviewIssue(issue({ body }), {
      ...facts,
      domainSince: "2026-12-01T00:00:00Z",
    });
    expect(incomplete.labels).toEqual([
      LABEL.platform,
      LABEL.incomplete,
      LABEL.newDomain,
    ]);
    const spam = reviewIssue(issue(), { ...facts, author: promoter });
    expect(spam.labels).toEqual([LABEL.platform, LABEL.spam]);
  });

  it("takes one suggestion per person every 30 days", () => {
    const body = form({ [FIELD.url]: "https://another.dev/jobs" });
    const review = (createdAt: string): string =>
      reviewIssue(issue(), {
        ...facts,
        earlier: [issue({ number: 45, body, createdAt })],
      }).outcome;
    expect(review("2027-01-15T00:00:00Z")).toBe("invalid");
    expect(review("2026-12-15T00:00:00Z")).toBe("ok");
  });

  it("treats a promotion campaign as spam, even with a perfect form", () => {
    expect(reviewIssue(issue(), { ...facts, author: promoter }).outcome).toBe(
      "spam",
    );
  });

  it("treats mass posting as spam, inside or outside the form", () => {
    const author = {
      ...facts.author,
      postsThisWeek: { found: 404, complete: false },
    };
    const body = "Suggesting **Example** (https://example.com).";
    for (const text of [form(), body]) {
      expect(
        reviewIssue(issue({ body: text }), { ...facts, author }).outcome,
      ).toBe("spam");
    }
  });

  it("closes everything from an account that sent spam before", () => {
    const earlier = [issue({ number: 45, labels: [LABEL.spam] })];
    const body = `### ${OTHER_FORMS[1]}\n\nThe menu is broken.`;
    expect(reviewIssue(issue({ body }), { ...facts, earlier }).outcome).toBe(
      "spam",
    );
  });

  it("closes an issue outside the forms without calling it spam", () => {
    expect(
      reviewIssue(issue({ title: "The menu is broken", body: "It is." }), {
        ...facts,
        author: promoter,
      }).outcome,
    ).toBe("invalid");
  });

  it.each([
    [OTHER_FORMS[0], LABEL.correction],
    [OTHER_FORMS[1], LABEL.site],
  ])("only gives a type to the other forms: %s", (field, label) => {
    const body = `### ${field}\n\nSee https://example.com and https://a.dev.`;
    expect(
      reviewIssue(issue({ title: "Correct Arc", body }), {
        ...facts,
        author: promoter,
      }),
    ).toEqual({ outcome: "ok", reasons: [], labels: [label] });
  });
});

it("reads the names and labels that the forms really have", () => {
  const read = (file: string): string =>
    readFileSync(
      join(import.meta.dirname, "../.github/ISSUE_TEMPLATE", file),
      "utf8",
    );
  const suggestion = read("suggest-platform.yml");
  for (const label of Object.values(FIELD)) {
    expect(suggestion).toContain(`      label: ${label}\n`);
  }
  for (const line of DECLARATIONS)
    expect(suggestion).toContain(`- label: ${line}\n`);
  expect(suggestion.match(/- label: /g)).toHaveLength(4);
  expect(suggestion).toContain(`        - ${FREE}\n`);
  expect(suggestion).toContain(`\nlabels: ["${LABEL.platform}"]\n`);
  const correction = read("correct-platform.yml");
  expect(correction).toContain(`\nlabels: ["${LABEL.correction}"]\n`);
  const site = read("site.yml");
  expect(site).toContain(`\nlabels: ["${LABEL.site}"]\n`);
  const others = correction + site;
  for (const label of OTHER_FORMS) {
    expect(others).toContain(`      label: ${label}\n`);
  }
});

it("reconciles only workflow labels and preserves human decisions", () => {
  const stale = [LABEL.incomplete, LABEL.checkDomain, LABEL.checkAuthor];
  const manual = [LABEL.refused, "help wanted", "type: links"];
  const desired = [LABEL.platform, LABEL.spam];
  expect(labelChanges([...stale, ...manual], desired)).toEqual({
    add: desired,
    remove: stale,
  });
  expect(labelChanges([...desired, ...manual], desired)).toEqual({
    add: [],
    remove: [],
  });
});

it("never takes the spam label away, even when the posts are gone", () => {
  expect(labelChanges([LABEL.platform, LABEL.spam], [LABEL.platform])).toEqual({
    add: [],
    remove: [],
  });
});
