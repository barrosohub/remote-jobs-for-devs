import { ChevronDown } from "lucide-react";
import { useMessage } from "@/i18n/useMessage";
import type { PlatformEntry } from "../entry";
import { costLabel, typeLabel } from "../labels";
import { monogram } from "../monogram";
import { OpenToBadge } from "./OpenToBadge";
import { PlatformDetails } from "./PlatformDetails";

interface PlatformRowProps {
  platform: PlatformEntry;
  open: boolean;
  onToggle: () => void;
}

/**
 * One native disclosure for both layouts: the details open inside the row on
 * small screens and fill the third column on wide ones, where the closest
 * positioned ancestor is the workspace. It also works without JavaScript.
 */
export function PlatformRow({
  platform,
  open,
  onToggle,
}: PlatformRowProps): React.JSX.Element {
  const t = useMessage();

  return (
    <li className="border-b border-divider">
      <details name="platform" open={open} className="group">
        <summary
          id={platform.slug}
          onClick={(event) => {
            event.preventDefault();
            onToggle();
          }}
          className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-l-2 border-transparent px-4 py-3 -outline-offset-2 group-open:border-l-highlight group-open:bg-surface-selected hover:not-group-open:bg-surface-raised desk:grid-cols-[auto_minmax(0,1fr)_auto] desk:gap-y-0.5 desk:py-2.5"
        >
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-sm border border-divider bg-surface-raised font-mono text-code-sm font-medium text-content-muted group-open:border-highlight-edge group-open:bg-highlight-tint group-open:text-highlight desk:row-span-2"
          >
            {monogram(platform.name)}
          </span>
          <span className="font-semibold desk:hidden">{platform.name}</span>
          <ChevronDown
            aria-hidden="true"
            className="size-5 text-content-muted group-open:rotate-180 desk:hidden"
          />
          <span className="col-span-3 desk:col-span-1 desk:col-start-3 desk:row-span-2 desk:row-start-1">
            <OpenToBadge openTo={platform.openTo} />
          </span>
          <span className="col-span-3 text-content-muted desk:col-span-1 desk:col-start-2 desk:row-start-1 desk:text-body-sm">
            <span className="mr-2 hidden text-body-md font-semibold text-content desk:inline">
              {platform.name}
            </span>
            <span lang={platform.contentLang}>{platform.description}</span>
          </span>
          <span className="col-span-3 text-body-sm text-content-faint desk:col-span-1 desk:col-start-2 desk:row-start-2 desk:text-code-sm">
            {t(typeLabel[platform.type])}
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            {platform.candidateCost === "unconfirmed"
              ? t("cost.unconfirmed.full")
              : t(costLabel[platform.candidateCost])}
          </span>
        </summary>
        <div className="border-l-2 border-l-highlight bg-surface-selected px-4 pt-1 pb-4 desk:absolute desk:inset-y-0 desk:right-0 desk:w-90 desk:overflow-y-auto desk:border-l desk:border-l-divider desk:bg-surface-panel desk:p-6">
          <PlatformDetails platform={platform} />
        </div>
      </details>
    </li>
  );
}
