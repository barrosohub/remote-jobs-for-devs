import { useState } from "react";
import { useSearchParams } from "react-router";
import { useHydrated } from "@/shared/hooks/useHydrated";
import type { PlatformEntry } from "../entry";
import {
  EMPTY_FILTERS,
  filterPlatforms,
  parseFilters,
  serializeFilters,
  type Filters,
} from "../filters";

const SELECTED_PARAM = "platform";

interface View {
  filters: Filters;
  /** Undefined until the reader opens or closes a row; null means closed. */
  selected: string | null | undefined;
}

const INITIAL_VIEW: View = { filters: EMPTY_FILTERS, selected: undefined };

function parseView(params: URLSearchParams): View {
  return {
    filters: parseFilters(params),
    selected: params.get(SELECTED_PARAM) ?? undefined,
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
  /** The open row. The first result opens until the reader chooses. */
  selected: string | null;
  hasFilters: boolean;
  /** False until the page can react to input. */
  ready: boolean;
  setFilters: (filters: Filters) => void;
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
  const chosen = results.find(({ slug }) => slug === view.selected);

  function update(next: View): void {
    setEdited(next);
    setSearchParams(serializeView(next), {
      replace: true,
      preventScrollReset: true,
    });
  }

  return {
    filters: view.filters,
    results,
    selected:
      view.selected === null ? null : ((chosen ?? results[0])?.slug ?? null),
    hasFilters: serializeFilters(view.filters).size > 0,
    ready,
    setFilters: (filters) => {
      update({ ...view, filters });
    },
    select: (selected) => {
      update({ ...view, selected });
    },
  };
}
