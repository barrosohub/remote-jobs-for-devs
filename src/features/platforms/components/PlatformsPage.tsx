import type { LocalizedPaths } from "@/i18n/locale";
import { PageShell } from "@/shared/components/PageShell";
import type { PlatformEntry } from "../entry";
import { usePlatformFilters } from "../hooks/usePlatformFilters";
import { PlatformWorkspace } from "./PlatformWorkspace";
import { SearchField } from "./SearchField";

interface PlatformsPageProps {
  /** This page in each language, for the language links. */
  paths: LocalizedPaths;
  title: string;
  intro: React.ReactNode;
  platforms: readonly PlatformEntry[];
}

/** The home page and every category: an introduction and the workspace. */
export function PlatformsPage({
  paths,
  title,
  intro,
  platforms,
}: PlatformsPageProps): React.JSX.Element {
  const view = usePlatformFilters(platforms);

  return (
    <PageShell
      paths={paths}
      search={
        <SearchField
          value={view.filters.query}
          onChange={(query) => {
            view.setFilters({ ...view.filters, query });
          }}
        />
      }
    >
      <div className="flex flex-col desk:h-full">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1.5 border-b border-divider bg-surface-panel px-4 py-4 desk:py-3">
          <h1 className="text-title-lg leading-title-lg font-semibold tracking-title-lg text-balance desk:text-title-md desk:leading-title-md desk:tracking-title-md">
            {title}
          </h1>
          <div className="max-w-[80ch] text-pretty text-content-muted desk:text-body-sm">
            {intro}
          </div>
        </div>
        <PlatformWorkspace platforms={platforms} view={view} />
      </div>
    </PageShell>
  );
}
