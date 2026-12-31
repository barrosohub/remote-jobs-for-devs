import { afterEach, expect, it, vi } from "vitest";

const originalArgv = process.argv;

afterEach(() => {
  process.argv = originalArgv;
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.resetModules();
});

/** Runs the script on one platform and returns what it printed and asked. */
async function check({
  before,
  since,
}: {
  before?: string;
  since?: string;
}): Promise<{ output: string; asked: number }> {
  const registrationDate = vi.fn(() => Promise.resolve(since));
  const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.doMock("node:timers/promises", () => ({ setTimeout: vi.fn() }));
  vi.doMock("./domain-age.ts", () => ({ registrationDate }));
  vi.doMock("./platforms.ts", () => ({
    root: "/",
    readPlatforms: () =>
      Promise.resolve([
        { name: "Example", slug: "example", url: "https://www.example.com/a" },
      ]),
  }));
  vi.doMock("node:child_process", () => ({
    execFileSync: (_: string, [command]: string[]) => {
      if (command === "rev-parse") return "abc\n";
      if (before === undefined) throw new Error("not in this commit");
      return JSON.stringify({ url: before });
    },
  }));
  process.argv = ["node", "check-domains.ts", "main"];
  await import("./check-domains.ts");
  return {
    output: log.mock.calls.join("\n"),
    asked: registrationDate.mock.calls.length,
  };
}

const daysAgo = (days: number): string =>
  new Date(Date.now() - days * 86_400_000).toISOString();

it("does not ask about a platform that is already on the list", async () => {
  const { asked } = await check({ before: "https://example.com/b" });
  expect(asked).toBe(0);
});

it("accepts a new platform with a domain of more than one year", async () => {
  const { output } = await check({ since: daysAgo(366) });
  expect(output).toContain("1 new sites checked");
});

it.each([
  ["a new platform", undefined],
  ["a listed platform that moves to another site", "https://old.example"],
])("refuses %s with a domain of one year or less", async (_, before) => {
  await expect(
    check({ since: daysAgo(364), ...(before && { before }) }),
  ).rejects.toThrow(/example\.com was registered on .* without exceptions/);
});

it("asks twice, and then asks a person, when the registry has no date", async () => {
  const { output, asked } = await check({});
  expect(asked).toBe(2);
  expect(output).toContain("::warning file=data/platforms/example.json::");
});
