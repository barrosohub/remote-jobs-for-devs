import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { homePaths } from "../src/config/paths.ts";
import {
  CATEGORIES,
  categoryPaths,
} from "../src/features/platforms/categories.ts";
import messages from "../src/i18n/en.json" with { type: "json" };
import { readPlatforms, whoCanApply } from "./platforms.ts";

/**
 * The list for programs and AI agents: llms.txt to read, platforms.json to
 * filter. Both come from data/platforms, like the pages.
 */
export async function writeAgentFiles(
  outDir: string,
  siteUrl: string,
): Promise<void> {
  const platforms = await readPlatforms();
  const href = (path: string): string => new URL(path, siteUrl).href;
  const updatedAt = platforms
    .map(({ verifiedAt }) => verifiedAt)
    .sort()
    .at(-1);

  await writeFile(
    join(outDir, "platforms.json"),
    JSON.stringify({
      name: messages["home.meta.title"],
      url: href(homePaths.en),
      license: "MIT",
      updatedAt,
      platforms: platforms.map((platform) => ({
        ...platform,
        // Only the link check needs it, and JSON leaves undefined out.
        manualLinkCheck: undefined,
        whoCanApply: whoCanApply(platform),
        page: href(`${homePaths.en}?platform=${platform.slug}`),
      })),
    }),
  );

  await writeFile(
    join(outDir, "llms.txt"),
    [
      "# Remote Jobs for Devs",
      "",
      `> ${messages["home.meta.description"]}`,
      "",
      `The list has ${String(platforms.length)} platforms, last checked on ${String(updatedAt)}. "Depends on the job" means that each listing sets its own location rule. Details can change, so check the platform's own site before you apply.`,
      "",
      "## Data",
      "",
      `- [platforms.json](${href("platforms.json")}): every platform with who can apply, the source and quote behind that answer, type, focus, cost, languages, and the day it was checked`,
      "",
      "## Pages",
      "",
      "Every page is also available as Markdown: ask for `text/markdown` in the `Accept` header, or add `index.md` to its address.",
      "",
      `- [All platforms](${href(homePaths.en)}): also in [Portuguese](${href(homePaths.pt)}) and [Spanish](${href(homePaths.es)})`,
      ...CATEGORIES.map(
        (category) =>
          `- [${messages[category.title]}](${href(categoryPaths(category).en)}): ${messages[category.description]}`,
      ),
      "",
      "## Platforms",
      "",
      ...platforms.map(
        (platform) =>
          `- [${platform.name}](${platform.url}): ${platform.description.en} Who can apply: ${whoCanApply(platform)}. Type: ${messages[`type.${platform.type}`]}. Cost: ${messages[`cost.${platform.candidateCost}`]}.`,
      ),
      "",
    ].join("\n"),
  );
}
