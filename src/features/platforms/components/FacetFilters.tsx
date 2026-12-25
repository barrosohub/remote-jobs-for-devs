import { useMessage } from "@/i18n/useMessage";
import type { PlatformEntry } from "../entry";
import {
  countFacetOptions,
  EMPTY_FILTERS,
  FACET_KEYS,
  FACET_OPTIONS,
  toggleFacet,
  type FacetKey,
  type Filters,
} from "../filters";
import { facetLabel, facetOptionLabel } from "../labels";

interface FacetFiltersProps {
  platforms: readonly PlatformEntry[];
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function FacetFilters({
  platforms,
  filters,
  onChange,
}: FacetFiltersProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 desk:grid-cols-1">
      {FACET_KEYS.filter((key) => hasChoice(platforms, key)).map((key) => (
        <Facet
          key={key}
          facet={key}
          selected={filters[key]}
          counts={countFacetOptions(platforms, filters, key)}
          onToggle={(value) => {
            onChange(toggleFacet(filters, key, value));
          }}
        />
      ))}
    </div>
  );
}

/** In a category every platform can share the same value. */
function hasChoice(
  platforms: readonly PlatformEntry[],
  key: FacetKey,
): boolean {
  const counts = countFacetOptions(platforms, EMPTY_FILTERS, key);
  return [...counts.values()].filter((count) => count > 0).length > 1;
}

interface FacetProps {
  facet: FacetKey;
  selected: readonly string[];
  counts: ReadonlyMap<string, number>;
  onToggle: (value: string) => void;
}

function Facet({
  facet,
  selected,
  counts,
  onToggle,
}: FacetProps): React.JSX.Element {
  const t = useMessage();

  return (
    <fieldset className="border-divider desk:border-t desk:pt-4">
      <legend className="mb-1.5 font-medium desk:float-left desk:w-full">
        {t(facetLabel[facet])}
      </legend>
      <div className="clear-both">
        {FACET_OPTIONS[facet].map((option) => {
          const label = facetOptionLabel[facet][option];
          const checked = selected.includes(option);
          const count = counts.get(option) ?? 0;
          if (!label || (count === 0 && !checked)) return null;

          return (
            <label
              key={option}
              className="flex min-h-11 cursor-pointer items-center gap-2.5 text-content-muted has-checked:text-content hover:text-content desk:min-h-7 desk:text-body-sm"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => {
                  onToggle(option);
                }}
                className="size-5 shrink-0 accent-primary desk:size-4"
              />
              {t(label)}
              <span className="ml-auto font-mono text-code-sm font-medium text-content-faint">
                {count}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
