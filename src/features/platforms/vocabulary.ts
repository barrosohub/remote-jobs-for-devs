/** Closed vocabularies, kept free of Zod so the browser bundle stays small. */
export const PLATFORM_TYPES = [
  "job-board",
  "talent-marketplace",
  "recruiting",
] as const;
export const FOCUSES = ["dev", "tech", "general"] as const;
export const CANDIDATE_COSTS = [
  "free",
  "partial",
  "paid",
  "unconfirmed",
] as const;
export const LANGUAGES = ["en", "pt", "es"] as const;

/** Who can apply, by where they live. */
export const SCOPES = [
  "worldwide",
  "varies",
  "regions",
  "unconfirmed",
] as const;

export const REGIONS = [
  "africa",
  "asia",
  "europe",
  "latin-america",
  "middle-east",
  "north-america",
  "oceania",
] as const;
export type Region = (typeof REGIONS)[number];

/** Countries a platform can be limited to. Add one here and in src/i18n. */
export const COUNTRY_REGION = {
  BR: "latin-america",
  GB: "europe",
  US: "north-america",
} as const satisfies Record<string, Region>;
export type Country = keyof typeof COUNTRY_REGION;

export type Area = Region | Country;
export const AREAS = [
  ...REGIONS,
  ...(Object.keys(COUNTRY_REGION) as Country[]),
] as const satisfies readonly Area[];

export function regionOf(area: Area): Region {
  return area in COUNTRY_REGION
    ? COUNTRY_REGION[area as Country]
    : (area as Region);
}
