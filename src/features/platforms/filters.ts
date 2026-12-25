import type {
  CandidateCost,
  Focus,
  PlatformEntry,
  PlatformType,
  Scope,
} from "./entry";
import {
  CANDIDATE_COSTS,
  FOCUSES,
  PLATFORM_TYPES,
  REGIONS,
  regionOf,
  SCOPES,
  type Region,
} from "./vocabulary";

export interface Filters {
  query: string;
  /** Where the reader lives. Null means every region. */
  region: Region | null;
  open: Scope[];
  type: PlatformType[];
  focus: Focus[];
  cost: CandidateCost[];
}

export type FacetKey = Exclude<keyof Filters, "query" | "region">;

export const FACET_OPTIONS = {
  open: SCOPES,
  type: PLATFORM_TYPES,
  focus: FOCUSES,
  cost: CANDIDATE_COSTS,
} as const satisfies { [K in FacetKey]: readonly Filters[K][number][] };

export const FACET_KEYS = Object.keys(FACET_OPTIONS) as FacetKey[];

export const EMPTY_FILTERS: Filters = {
  query: "",
  region: null,
  open: [],
  type: [],
  focus: [],
  cost: [],
};

const QUERY_PARAM = "q";
const REGION_PARAM = "region";

function readFacet<T extends string>(
  params: URLSearchParams,
  key: FacetKey,
  options: readonly T[],
): T[] {
  const requested = new Set(params.get(key)?.split(",") ?? []);
  return options.filter((option) => requested.has(option));
}

export function parseRegion(value: string | null): Region | null {
  return REGIONS.find((region) => region === value) ?? null;
}

/** Unknown values in a shared link are ignored instead of emptying the list. */
export function parseFilters(params: URLSearchParams): Filters {
  return {
    query: params.get(QUERY_PARAM) ?? "",
    region: parseRegion(params.get(REGION_PARAM)),
    open: readFacet(params, "open", FACET_OPTIONS.open),
    type: readFacet(params, "type", FACET_OPTIONS.type),
    focus: readFacet(params, "focus", FACET_OPTIONS.focus),
    cost: readFacet(params, "cost", FACET_OPTIONS.cost),
  };
}

export function serializeFilters(filters: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set(QUERY_PARAM, filters.query);
  if (filters.region) params.set(REGION_PARAM, filters.region);
  for (const key of FACET_KEYS) {
    if (filters[key].length > 0) params.set(key, filters[key].join(","));
  }
  return params;
}

export function toggleFacet(
  filters: Filters,
  key: FacetKey,
  value: string,
): Filters {
  const current: readonly string[] = filters[key];
  const next = FACET_OPTIONS[key].filter((option) =>
    option === value ? !current.includes(option) : current.includes(option),
  );
  return { ...filters, [key]: next };
}

/** The options that `next` turns on. The search text is left out on purpose. */
export function addedFilters(
  previous: Filters,
  next: Filters,
): { filter: string; value: string }[] {
  const added = FACET_KEYS.flatMap((key) => {
    const current: readonly string[] = previous[key];
    return next[key]
      .filter((value) => !current.includes(value))
      .map((value) => ({ filter: key, value }));
  });
  return next.region && next.region !== previous.region
    ? [{ filter: "region", value: next.region }, ...added]
    : added;
}

/** Checkbox filters in use. Search and region have their own controls. */
export function countActiveFacets(filters: Filters): number {
  return FACET_KEYS.reduce((total, key) => total + filters[key].length, 0);
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function facetValue(platform: PlatformEntry, key: FacetKey): string {
  switch (key) {
    case "open":
      return platform.openTo.scope;
    case "type":
      return platform.type;
    case "focus":
      return platform.focus;
    case "cost":
      return platform.candidateCost;
  }
}

function matchesQuery(platform: PlatformEntry, query: string): boolean {
  const haystack = normalize(`${platform.name} ${platform.description}`);
  return normalize(query)
    .split(/\s+/)
    .every((term) => haystack.includes(term));
}

/** Only hides platforms known to leave the region out. */
function acceptsRegion(
  platform: PlatformEntry,
  region: Region | null,
): boolean {
  const { openTo } = platform;
  if (region === null || openTo.scope !== "regions") return true;
  return openTo.areas.some((area) => regionOf(area) === region);
}

export function filterPlatforms(
  platforms: readonly PlatformEntry[],
  filters: Filters,
): PlatformEntry[] {
  return platforms.filter(
    (platform) =>
      matchesQuery(platform, filters.query) &&
      acceptsRegion(platform, filters.region) &&
      FACET_KEYS.every((key) => {
        const selected: readonly string[] = filters[key];
        return (
          selected.length === 0 || selected.includes(facetValue(platform, key))
        );
      }),
  );
}

/** How many results each option would show, given every other active filter. */
export function countFacetOptions(
  platforms: readonly PlatformEntry[],
  filters: Filters,
  key: FacetKey,
): Map<string, number> {
  const counts = new Map<string, number>(
    FACET_OPTIONS[key].map((option) => [option, 0]),
  );
  for (const platform of filterPlatforms(platforms, {
    ...filters,
    [key]: [],
  })) {
    const value = facetValue(platform, key);
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}
