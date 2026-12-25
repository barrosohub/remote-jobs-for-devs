import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { track } from "@/shared/analytics";
import { useHydrated } from "@/shared/hooks/useHydrated";
import type { PlatformEntry } from "../entry";
import {
  addedFilters,
  EMPTY_FILTERS,
  filterPlatforms,
  parseFilters,
  serializeFilters,
  type Filters,
} from "../filters";

const SELECTED_PARAM = "platform";

interface View {
  filters: Filters;
  selected: string | null;
}

const INITIAL_VIEW: View = { filters: EMPTY_FILTERS, selected: null };

function parseView(params: URLSearchParams): View {
  return {
    filters: parseFilters(params),
    selected: params.get(SELECTED_PARAM),
  };
}

function serializeView(view: View): URLSearchParams {
  const params = serializeFilters(view.filters);
  if (view.selected) params.set(SELECTED_PARAM, view.selected);
  return params;
}

export interface PlatformFilters {
  filters: Filters;
  results: PlatformEntry[];
  /** The open row, while the filters keep it in the results. */
  selected: string | null;
  hasFilters: boolean;
  /** False until the page can react to input. */
  ready: boolean;
  setFilters: (filters: Filters) => void;
  /** Keeps its identity, so opening a row does not render the others. */
  select: (slug: string | null) => void;
}

/**
 * The URL seeds the view and follows every change, so any view can be shared as
 * a link. State stays local because navigation is asynchronous and would make
 * the controls flicker back before they settle.
 */
export function usePlatformFilters(
  platforms: readonly PlatformEntry[],
): PlatformFilters {
  const ready = useHydrated();
  const [searchParams, setSearchParams] = useSearchParams();
  const [edited, setEdited] = useState<View | null>(null);
  // The prerendered page knows nothing about the query string, so the first
  // client render has to ignore it too.
  const view = edited ?? (ready ? parseView(searchParams) : INITIAL_VIEW);
  const results = filterPlatforms(platforms, view.filters);

  function update(next: View): void {
    setEdited(next);
    setSearchParams(serializeView(next), {
      replace: true,
      preventScrollReset: true,
    });
  }

  const latestView = useRef(view);
  const latestUpdate = useRef(update);
  useEffect(() => {
    latestView.current = view;
    latestUpdate.current = update;
  });
  const select = useCallback((selected: string | null) => {
    latestUpdate.current({ ...latestView.current, selected });
    if (selected) track("platform_opened", { platform: selected });
  }, []);

  return {
    filters: view.filters,
    results,
    selected: results.find(({ slug }) => slug === view.selected)?.slug ?? null,
    hasFilters: serializeFilters(view.filters).size > 0,
    ready,
    setFilters: (filters) => {
      update({ ...view, filters });
      for (const added of addedFilters(view.filters, filters)) {
        track("filter_used", added);
      }
    },
    select,
  };
}
