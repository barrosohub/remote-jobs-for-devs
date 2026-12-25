import { X } from "lucide-react";
import { useMessage } from "@/i18n/useMessage";
import { FACET_KEYS, toggleFacet, type Filters } from "../filters";
import { areaLabel, facetOptionLabel } from "../labels";

interface ActiveFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

/** One removable chip for the region and one for each checked option. */
export function ActiveFilters({
  filters,
  onChange,
}: ActiveFiltersProps): React.JSX.Element | null {
  const t = useMessage();
  const chips = FACET_KEYS.flatMap((key) =>
    filters[key].flatMap((option) => {
      const label = facetOptionLabel[key][option];
      return label
        ? [
            {
              id: `${key}-${option}`,
              name: t(label),
              next: toggleFacet(filters, key, option),
            },
          ]
        : [];
    }),
  );
  if (filters.region) {
    chips.unshift({
      id: "region",
      name: t(areaLabel[filters.region]),
      next: { ...filters, region: null },
    });
  }
  if (chips.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2">
      {chips.map(({ id, name, next }) => (
        <li key={id}>
          <button
            type="button"
            aria-label={t("filters.remove", { name })}
            onClick={() => {
              onChange(next);
            }}
            className="flex min-h-7 cursor-pointer items-center gap-1.5 rounded-sm border border-highlight-edge bg-highlight-tint px-2 font-mono text-code-sm font-medium text-highlight"
          >
            {name}
            <X aria-hidden="true" className="size-3.5" />
          </button>
        </li>
      ))}
    </ul>
  );
}
