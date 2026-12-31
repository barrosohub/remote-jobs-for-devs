import { afterEach, expect, it, vi } from "vitest";

const original = process.argv;
const example = {
  number: 50,
  title: "Add Example",
  body: "### Name of the platform\n\nExample\n\n### Link to its jobs or sign-up page\n\nhttps://example.com",
  state: "open",
  created_at: "2026-12-31T00:00:00Z",
  author_association: "NONE",
  user: { login: "example", type: "User" },
  labels: [{ name: "invalid" }, { name: "help wanted" }],
};

afterEach(() => {
  process.argv = original;
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetModules();
});

async function check(
  overrides = {},
  dryRun = false,
  campaign = true,
  edit = {},
) {
  let reads = 0;
  const writes: { method: string; path: string; body: unknown }[] = [];
  const issue = { ...example, ...overrides };
  vi.stubEnv("DRY_RUN", String(dryRun));
  vi.stubEnv("FORCE", "true");
  vi.stubEnv("GITHUB_TOKEN", "test");
  process.argv = ["node", "check-issue.ts", "50"];
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  function respond(url: string, options: RequestInit) {
    const { hostname, pathname, searchParams } = new URL(url);
    if (hostname !== "api.github.com")
      return new Response(null, { status: 404 });
    const method = options.method ?? "GET";
    if (method !== "GET") {
      writes.push({
        method,
        path: pathname.split("/issues/50")[1] ?? "",
        body:
          typeof options.body === "string"
            ? JSON.parse(options.body)
            : undefined,
      });
      return new Response(null, { status: 204 });
    }
    if (pathname.endsWith("/issues/50"))
      return Response.json(reads++ === 0 ? issue : { ...issue, ...edit });
    if (pathname.startsWith("/users/"))
      return Response.json({ created_at: "2020-01-01T00:00:00Z" });
    if (pathname === "/search/issues") {
      const items = campaign
        ? ["a", "b", "c"].map((repository_url) => ({ repository_url }))
        : [];
      return Response.json({ total_count: items.length, items });
    }
    if (searchParams.get("page") === "1")
      return Response.json(Array(100).fill({ pull_request: {} }));
    return Response.json([
      {
        ...example,
        number: 1,
        id: 999,
        labels: [],
        user: { login: "older", type: "User" },
      },
    ]);
  }
  vi.stubGlobal("fetch", (url: string, options: RequestInit) =>
    Promise.resolve(respond(url, options)),
  );
  await import("./check-issue.ts");
  return writes;
}

it("previews without writes", async () => {
  expect(await check({}, true)).toEqual([]);
});

it("replaces a stale verdict and protects unrelated labels on a campaign", async () => {
  const writes = await check();
  expect(writes.map(({ method, path }) => [method, path])).toEqual([
    ["POST", "/labels"],
    ["DELETE", "/labels/invalid"],
    ["POST", "/comments"],
    ["PATCH", ""],
    ["PUT", "/lock"],
  ]);
  expect(writes[0]?.body).toEqual({
    labels: ["type: platform", "closed: spam"],
  });
});

it("does not comment or lock again on a closed spam report", async () => {
  const labels = ["spam", "invalid"].map((name) => ({ name }));
  const writes = await check({ labels, state: "closed", locked: true });
  expect(writes.map((write) => write.path)).toEqual([
    "/labels",
    "/labels/spam",
    "/labels/invalid",
  ]);
});

it("links to a duplicate beyond the first page using its database ID", async () => {
  const writes = await check({}, false, false);
  expect(writes.at(-1)?.body).toEqual({
    state: "closed",
    state_reason: "duplicate",
    duplicate_issue_id: 999,
  });
});

it("skips internal automation", async () => {
  expect(
    await check({ user: { login: "github-actions[bot]", type: "Bot" } }),
  ).toEqual([]);
});
it("rejects external bot submissions", async () => {
  const writes = await check({ user: { login: "other[bot]", type: "Bot" } });
  expect(writes[0]?.body).toEqual({
    labels: ["type: platform", "closed: bot"],
  });
});

it("never reverses an editorial decision", async () => {
  expect(await check({ labels: [{ name: "decision: accepted" }] })).toEqual([]);
});

it("drops a stale result when a maintainer decides during the search", async () => {
  const changes = { labels: [{ name: "decision: refused" }] };
  expect(await check({}, false, true, changes)).toEqual([]);
});
