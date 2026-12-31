import { execFileSync } from "node:child_process";
import { LABEL } from "./issue-rules.ts";

// Create missing labels only. Preserve descriptions and colors set by maintainers.
const colors = {
  type: "1d76db",
  closed: "d93f0b",
  check: "fbca04",
  decision: "0e8a16",
};
const existing = new Set(
  execFileSync(
    "gh",
    ["label", "list", "--limit", "1000", "--json", "name", "--jq", ".[].name"],
    { encoding: "utf8" },
  ).split("\n"),
);

for (const name of [...Object.values(LABEL), "type: links"]) {
  if (existing.has(name)) continue;
  const color =
    Object.entries(colors).find(([prefix]) =>
      name.startsWith(prefix + ":"),
    )?.[1] ?? "ededed";
  execFileSync("gh", ["label", "create", name, "--color", color], {
    stdio: "inherit",
  });
}
