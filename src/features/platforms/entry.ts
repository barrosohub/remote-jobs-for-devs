// Relative, because the build config reads this module through the categories.
import { languageTag, type Locale } from "../../i18n/locale.ts";
import type { Platform } from "./schema.ts";
import type { Area } from "./vocabulary.ts";

type ContentLang = keyof Platform["description"];

interface Evidence {
  text: string;
  /** Set for a verbatim quote, absent for a description of the page. */
  quoteLang?: Platform["languages"][number];
}

type Sourced<T> = T & { sourceUrl: string; evidence: Evidence };

export type OpenTo =
  | Sourced<{ scope: "worldwide" | "varies" }>
  | Sourced<{ scope: "regions"; areas: Area[] }>
  | { scope: "unconfirmed" };

/** What a page needs to know about a platform, in the language of the page. */
export interface PlatformEntry extends Pick<
  Platform,
  | "slug"
  | "name"
  | "url"
  | "type"
  | "focus"
  | "candidateCost"
  | "languages"
  | "verifiedAt"
> {
  description: string;
  /** Address of its icon, when we have one. */
  icon?: string;
  /** The language of the description and of a note, not of a quote. */
  contentLang: ContentLang;
  openTo: OpenTo;
  /** Written out at build time, so every browser shows the same text. */
  checkedOn: string;
}

export type Scope = OpenTo["scope"];
export type PlatformType = PlatformEntry["type"];
export type Focus = PlatformEntry["focus"];
export type CandidateCost = PlatformEntry["candidateCost"];
export type Language = PlatformEntry["languages"][number];

function formatDate(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(languageTag[locale], {
    timeZone: "UTC",
    day: "2-digit",
    // A number would be ambiguous in English: 04/05 is April 5 or May 4.
    month: locale === "en" ? "short" : "2-digit",
    year: "numeric",
  }).format(new Date(isoDate));
}

function localizeOpenTo(openTo: Platform["openTo"], lang: ContentLang): OpenTo {
  if (openTo.scope === "unconfirmed") return openTo;
  const { evidence } = openTo;
  return {
    ...openTo,
    evidence:
      "quote" in evidence
        ? { text: evidence.quote, quoteLang: evidence.lang }
        : { text: evidence.note[lang] },
  };
}

export function toEntry(
  platform: Platform,
  locale: Locale,
  icon?: string,
): PlatformEntry {
  const contentLang = locale === "pt" ? "pt" : "en";
  return {
    slug: platform.slug,
    name: platform.name,
    url: platform.url,
    type: platform.type,
    focus: platform.focus,
    candidateCost: platform.candidateCost,
    languages: platform.languages,
    verifiedAt: platform.verifiedAt,
    checkedOn: formatDate(platform.verifiedAt, locale),
    description: platform.description[contentLang],
    contentLang,
    ...(icon && { icon }),
    openTo: localizeOpenTo(platform.openTo, contentLang),
  };
}
