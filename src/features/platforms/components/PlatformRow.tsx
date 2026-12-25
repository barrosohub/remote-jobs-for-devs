import { ChevronDown } from "lucide-react";
import { useMessage } from "@/i18n/useMessage";
import type { PlatformEntry } from "../entry";
import { costLabel, typeLabel } from "../labels";
import { OpenToBadge } from "./OpenToBadge";
import { PlatformDetails } from "./PlatformDetails";
import { PlatformIcon } from "./PlatformIcon";

interface PlatformRowProps {
  platform: PlatformEntry;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * One native disclosure for both layouts: the details open inside the row on
 * small screens and fill the third column on wide ones, where the closest
 * positioned ancestor is the workspace. It also works without JavaScript.
 */
export function PlatformRow({
  platform,
  open,
  onOpenChange,
}: PlatformRowProps): React.JSX.Element {
  const t = useMessage();

  return (
    <li className="border-b border-divider">
      <details name="platform" open={open} className="group">
        <summary
          id={platform.slug}
          onClick={(event) => {
            event.preventDefault();
            onOpenChange(!open);
          }}
          className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-l-2 border-transparent px-4 py-3 -outline-offset-2 group-open:border-l-highlight group-open:bg-surface-selected hover:not-group-open:bg-surface-raised desk:grid-cols-[auto_minmax(0,1fr)_auto] desk:gap-y-0.5 desk:py-2.5"
        >
          <PlatformIcon platform={platform} className="desk:row-span-2" />
          <span className="font-semibold desk:hidden">{platform.name}</span>
          <ChevronDown
            aria-hidden="true"
            className="size-5 text-content-muted group-open:rotate-180 desk:hidden"
          />
          <span className="col-span-3 desk:col-span-1 desk:col-start-3 desk:row-span-2 desk:row-start-1">
            <OpenToBadge openTo={platform.openTo} />
          </span>
          <span className="col-span-3 text-content-muted desk:col-span-1 desk:col-start-2 desk:row-start-1 desk:flex desk:items-baseline desk:text-body-sm">
            <span className="mr-2 hidden shrink-0 text-body-md font-semibold text-content desk:inline">
              {platform.name}
            </span>
            {/* One line, so opening the details never moves the rows. */}
            <span lang={platform.contentLang} className="desk:truncate">
              {platform.description}
            </span>
          </span>
          <span className="col-span-3 text-body-sm text-content-faint desk:col-span-1 desk:col-start-2 desk:row-start-2 desk:truncate desk:text-code-sm">
            {t(typeLabel[platform.type])}
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            {platform.candidateCost === "unconfirmed"
              ? t("cost.unconfirmed.full")
              : t(costLabel[platform.candidateCost])}
          </span>
        </summary>
        <div className="border-l-2 border-l-highlight bg-surface-selected px-4 pt-1 pb-4 desk:absolute desk:inset-y-0 desk:right-0 desk:w-(--details) desk:overflow-y-auto desk:border-l desk:border-l-divider desk:@container desk:bg-surface-panel desk:p-6 xl:desk:p-8">
          <PlatformDetails
            platform={platform}
            onClose={(event) => {
              // A click must not scroll the list; a key press may.
              document
                .getElementById(platform.slug)
                ?.focus({ preventScroll: event.detail > 0 });
              onOpenChange(false);
            }}
          />
        </div>
      </details>
    </li>
  );
}
