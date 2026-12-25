import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { homePaths } from "../src/config/paths.ts";
import {
  CATEGORIES,
  categoryPaths,
  platformsIn,
} from "../src/features/platforms/categories.ts";
import {
  toEntry,
  type PlatformEntry,
} from "../src/features/platforms/entry.ts";
import { formatList, formatMessage, type Values } from "../src/i18n/format.ts";
import {
  LOCALES,
  messages,
  type Locale,
  type MessageId,
} from "../src/i18n/locale.ts";
import { readPlatforms } from "./platforms.ts";

type Translate = (id: MessageId, values?: Values) => string;

/** Who can apply, with the quote or note that shows it, and its source. */
function evidence(
  { checkedOn, openTo }: PlatformEntry,
  locale: Locale,
  t: Translate,
): string[] {
  if (openTo.scope === "unconfirmed") {
    return [
      `- ${t("facet.open")}: ${t("open.unconfirmed")}`,
      `- ${t("detail.noSource", { date: checkedOn })}`,
    ];
  }
  const { evidence: proof, scope, sourceUrl } = openTo;
  const answer =
    scope === "regions"
      ? t("open.only", {
          areas: formatList(
            openTo.areas.map((area) => t(`area.${area}`)),
            locale,
          ),
        })
      : t(`open.${scope}`);
  const host = new URL(sourceUrl).hostname.replace(/^www\./, "");
  const source = t("detail.source", { host, date: checkedOn }).replace(
    /<link>(.*?)<\/link>/,
    (_, text: string) => `[${text}](${sourceUrl})`,
  );
  return [
    `- ${t("facet.open")}: **${answer}**`,
    `- ${proof.quoteLang ? `“${proof.text}”` : proof.text}`,
    `- ${source}`,
  ];
}

function section(
  platform: PlatformEntry,
  locale: Locale,
  t: Translate,
): string {
  const { candidateCost, description, focus, languages, name, type, url } =
    platform;
  const spoken = languages.map((language) => t(`language.${language}`));
  return [
    `## [${name}](${url})`,
    "",
    description,
    "",
    ...evidence(platform, locale, t),
    `- ${t("facet.type")}: ${t(`type.${type}`)}`,
    `- ${t("facet.focus")}: ${t(`focus.${focus}`)}`,
    `- ${t("facet.cost")}: ${t(`cost.${candidateCost}`)}`,
    `- ${t("detail.languages", { count: languages.length })}: ${formatList(spoken, locale)}`,
  ].join("\n");
}

/**
 * Every page as Markdown, in an index.md next to its index.html. A URL rewrite
 * rule in Cloudflare answers with it when a program asks for text/markdown:
 * see docs/release-runbook.md.
 */
export async function writeMarkdownPages(
  outDir: string,
  siteUrl: string,
): Promise<number> {
  const data = await readPlatforms();
  let count = 0;
  for (const locale of LOCALES) {
    const t: Translate = (id, values = {}) =>
      formatMessage(messages[locale][id], values, locale);
    const all = data.map((platform) => toEntry(platform, locale));
    const home = new URL(homePaths[locale], siteUrl).href;
    const pages = [
      {
        path: homePaths[locale],
        title: t("home.headline"),
        description: t("home.meta.description"),
        intro: t("home.intro", { count: all.length }),
        platforms: all,
      },
      ...CATEGORIES.map((category) => ({
        path: categoryPaths(category)[locale],
        title: t(category.title),
        description: t(category.description),
        intro: `${t(category.intro)} [${t("nav.all")}](${home})`,
        platforms: platformsIn(category, all),
      })),
    ];
    for (const { path, title, description, intro, platforms } of pages) {
      const text = [
        [
          "---",
          `title: ${JSON.stringify(title)}`,
          `description: ${JSON.stringify(description)}`,
          `url: ${new URL(path, siteUrl).href}`,
          "---",
        ].join("\n"),
        `# ${title}`,
        intro,
        ...platforms.map((platform) => section(platform, locale, t)),
        t("footer.note"),
      ].join("\n\n");
      await writeFile(join(outDir, path, "index.md"), `${text}\n`);
      count++;
    }
  }
  return count;
}
