import { globSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import {
  platformSchema,
  type Platform,
} from "../src/features/platforms/schema.ts";
import { compareByName } from "../src/features/platforms/sort.ts";
import messages from "../src/i18n/en.json" with { type: "json" };

export const root = join(import.meta.dirname, "..");

const list = new Intl.ListFormat("en");

/** Who can apply, in words, for the README and for llms.txt. */
export function whoCanApply({ openTo }: Platform): string {
  if (openTo.scope !== "regions") return messages[`open.${openTo.scope}`];
  const areas = openTo.areas.map((area) => messages[`area.${area}`]);
  return `${list.format(areas)} only`;
}

/** Reports every invalid file at once, not only the first. */
export async function readPlatforms(): Promise<Platform[]> {
  const files = globSync("data/platforms/*.json", { cwd: root });
  const problems: string[] = [];
  const platforms: Platform[] = [];
  for (const file of files) {
    const content: unknown = JSON.parse(
      await readFile(join(root, file), "utf8"),
    );
    const parsed = platformSchema.safeParse(content);
    if (parsed.success) {
      platforms.push({ slug: basename(file, ".json"), ...parsed.data });
    } else {
      const issues = parsed.error.issues.map(
        (issue) => `  ${issue.path.join(".")}: ${issue.message}`,
      );
      problems.push([file, ...issues].join("\n"));
    }
  }
  if (problems.length > 0) throw new Error(`\n${problems.join("\n")}`);
  return platforms.sort(compareByName);
}
