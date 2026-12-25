import { categoriesPaths } from "../../config/paths.ts";
import type { Locale, MessageId } from "../../i18n/locale.ts";
import type { PlatformEntry } from "./entry.ts";
import { regionOf } from "./vocabulary.ts";

export interface Category {
  slug: Record<Locale, string>;
  title: MessageId;
  description: MessageId;
  intro: MessageId;
  includes: (platform: PlatformEntry) => boolean;
}

/** A page with fewer platforms than this says too little to be worth a visit. */
export const MIN_CATEGORY_SIZE = 5;

export const CATEGORIES: readonly Category[] = [
  {
    slug: { en: "latin-america", pt: "america-latina", es: "america-latina" },
    title: "category.latinAmerica.title",
    description: "category.latinAmerica.description",
    intro: "category.latinAmerica.intro",
    includes: ({ openTo }) =>
      openTo.scope === "regions" &&
      openTo.areas.some((area) => regionOf(area) === "latin-america"),
  },
  {
    slug: {
      en: "talent-marketplaces",
      pt: "marketplaces-de-talentos",
      es: "marketplaces-de-talento",
    },
    title: "category.marketplaces.title",
    description: "category.marketplaces.description",
    intro: "category.marketplaces.intro",
    includes: ({ type }) => type === "talent-marketplace",
  },
  {
    slug: { en: "developers-only", pt: "so-para-devs", es: "solo-para-devs" },
    title: "category.developers.title",
    description: "category.developers.description",
    intro: "category.developers.intro",
    includes: ({ focus }) => focus === "dev",
  },
  {
    slug: { en: "free", pt: "gratis", es: "gratis" },
    title: "category.free.title",
    description: "category.free.description",
    intro: "category.free.intro",
    includes: ({ candidateCost }) => candidateCost === "free",
  },
];

export function categoryPaths({ slug }: Category): Record<Locale, string> {
  return {
    en: `${categoriesPaths.en}${slug.en}/`,
    pt: `${categoriesPaths.pt}${slug.pt}/`,
    es: `${categoriesPaths.es}${slug.es}/`,
  };
}

export function platformsIn(
  category: Category,
  platforms: readonly PlatformEntry[],
): PlatformEntry[] {
  const included = platforms.filter(category.includes);
  if (included.length < MIN_CATEGORY_SIZE) {
    throw new Error(
      `Category "${category.slug.en}" has only ${String(included.length)} platforms`,
    );
  }
  return included;
}
