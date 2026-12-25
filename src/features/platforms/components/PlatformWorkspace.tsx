import { SlidersHorizontal } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useMessage } from "@/i18n/useMessage";
import { cn } from "@/shared/utils/cn";
import type { PlatformEntry } from "../entry";
import { countActiveFacets, EMPTY_FILTERS } from "../filters";
import type { PlatformFilters } from "../hooks/usePlatformFilters";
import { ActiveFilters } from "./ActiveFilters";
import { FacetFilters } from "./FacetFilters";
import { PlatformRow } from "./PlatformRow";
import { RegionRadios, RegionSelect } from "./RegionFilter";
import { SearchField } from "./SearchField";

interface PlatformWorkspaceProps {
  platforms: readonly PlatformEntry[];
  view: PlatformFilters;
}

export function PlatformWorkspace({
  platforms,
  view,
}: PlatformWorkspaceProps): React.JSX.Element {
  const t = useMessage();
  const panelId = useId();
  const [panelOpen, setPanelOpen] = useState(false);
  const { filters, results, selected, ready, setFilters, select } = view;

  // A shared link can point at a row far down the list.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("platform");
    if (slug) {
      document.getElementById(slug)?.scrollIntoView({ block: "center" });
    }
  }, []);

  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent): void => {
      const { target } = event;
      // Escape already has a meaning in these fields.
      if (
        event.key !== "Escape" ||
        (target instanceof Element &&
          target.matches("input[type=search], select"))
      ) {
        return;
      }
      const summary = document.getElementById(selected);
      if (summary?.parentElement?.contains(document.activeElement)) {
        summary.focus();
      }
      select(null);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [selected, select]);

  return (
    // The third column exists only while a row is open. :has() also covers the
    // page without JavaScript. It takes half of the window, or less when the
    // list would drop below 26.5rem next to the 15rem of the filters.
    <div className="desk:relative desk:grid desk:min-h-0 desk:flex-1 desk:grid-cols-[15rem_minmax(0,1fr)] desk:[--details:clamp(22.5rem,100%-41.5rem,50%)] desk:has-[details[open]]:grid-cols-[15rem_minmax(0,1fr)_var(--details)]">
      <fieldset
        // Choices made before the page is interactive would be lost.
        disabled={!ready}
        aria-label={t("filters.title")}
        className={cn(
          "contents desk:block desk:min-w-0 desk:border-r desk:border-divider desk:bg-surface-panel desk:p-4",
          // While disabled, nothing in here takes focus to scroll it by keyboard.
          ready ? "desk:overflow-y-auto" : "desk:overflow-hidden",
        )}
      >
        <div className="top-12 z-10 border-b border-divider bg-surface-panel px-4 py-3 tall:sticky desk:hidden">
          <SearchField
            value={filters.query}
            onChange={(query) => {
              setFilters({ ...filters, query });
            }}
          />
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
            <RegionSelect
              value={filters.region}
              onChange={(region) => {
                setFilters({ ...filters, region });
              }}
            />
            <button
              type="button"
              aria-expanded={panelOpen}
              aria-controls={panelId}
              onClick={() => {
                setPanelOpen((open) => !open);
              }}
              className="flex h-11 cursor-pointer items-center gap-2 rounded-md border border-edge bg-surface-raised px-3.5 font-medium"
            >
              <SlidersHorizontal aria-hidden="true" className="size-4" />
              {t("filters.toggle", { count: countActiveFacets(filters) })}
            </button>
          </div>
        </div>
        <div className="mb-4 hidden desk:block">
          <RegionRadios
            value={filters.region}
            onChange={(region) => {
              setFilters({ ...filters, region });
            }}
          />
        </div>
        <div
          id={panelId}
          className={cn(
            "border-b border-divider bg-surface-panel px-4 py-4 desk:block desk:border-0 desk:p-0",
            !panelOpen && "hidden",
          )}
        >
          <FacetFilters
            platforms={platforms}
            filters={filters}
            onChange={setFilters}
          />
        </div>
      </fieldset>

      <section
        id="platforms"
        aria-label={t("list.title")}
        className="min-w-0 desk:overflow-y-auto"
      >
        <div className="z-10 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2 border-b border-divider bg-surface-panel px-4 py-2 desk:sticky desk:top-0">
          <p role="status" className="font-medium">
            {t(
              results.length === platforms.length ? "list.all" : "list.count",
              { shown: results.length, total: platforms.length },
            )}
          </p>
          <ActiveFilters filters={filters} onChange={setFilters} />
          <div className="ml-auto text-body-sm text-content-muted">
            {view.hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setFilters(EMPTY_FILTERS);
                }}
                className="min-h-7 cursor-pointer font-medium underline-offset-4 hover:text-content hover:underline"
              >
                {t("filters.clear")}
              </button>
            ) : (
              t("list.sorted")
            )}
          </div>
        </div>
        {results.length > 0 ? (
          <ul>
            {results.map((platform) => (
              <PlatformRow
                key={platform.slug}
                platform={platform}
                open={platform.slug === selected}
                onOpenChange={(open) => {
                  select(open ? platform.slug : null);
                }}
              />
            ))}
          </ul>
        ) : (
          <p className="px-4 py-10 text-content-muted">{t("list.empty")}</p>
        )}
      </section>
    </div>
  );
}
