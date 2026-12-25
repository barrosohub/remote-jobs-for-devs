import { capture } from "@/shared/posthog";
import type { PlatformEntry } from "./entry";
import {
  EMPTY_FILTERS,
  FACET_KEYS,
  filterPlatforms,
  type Filters,
} from "./filters";

/** How long typing has to pause before a search counts as one. */
const SEARCH_PAUSE_MS = 1000;

let pendingSearch: ReturnType<typeof setTimeout> | undefined;

export function platformProperties(
  platform: PlatformEntry,
): Record<string, string> {
  return {
    platform_slug: platform.slug,
    platform_type: platform.type,
    platform_focus: platform.focus,
    candidate_cost: platform.candidateCost,
    open_to_scope: platform.openTo.scope,
  };
}

/**
 * Records what changed between two sets of filters. The search text is typed by
 * the visitor, so only the number of results it found is sent.
 */
export function trackFiltersChange(
  platforms: readonly PlatformEntry[],
  previous: Filters,
  next: Filters,
): void {
  const resultsCount = filterPlatforms(platforms, next).length;

  if (next === EMPTY_FILTERS) {
    clearTimeout(pendingSearch);
    capture("platform_filters_cleared", { results_count: resultsCount });
    return;
  }

  if (next.query !== previous.query) {
    clearTimeout(pendingSearch);
    if (next.query.trim()) {
      pendingSearch = setTimeout(() => {
        capture("platform_search_performed", { results_count: resultsCount });
      }, SEARCH_PAUSE_MS);
    }
  }

  if (next.region !== previous.region) {
    capture("platform_filter_changed", {
      filter: "region",
      value: next.region ?? "all",
      action: next.region ? "applied" : "removed",
      results_count: resultsCount,
    });
  }

  for (const key of FACET_KEYS) {
    const before: readonly string[] = previous[key];
    const after: readonly string[] = next[key];
    const added = after.filter((value) => !before.includes(value));
    const removed = before.filter((value) => !after.includes(value));
    for (const value of [...added, ...removed]) {
      capture("platform_filter_changed", {
        filter: key,
        value,
        action: added.includes(value) ? "applied" : "removed",
        results_count: resultsCount,
      });
    }
  }
}
