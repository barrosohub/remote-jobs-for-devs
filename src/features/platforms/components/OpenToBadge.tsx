import { CircleHelp, Globe, Info, MapPin } from "lucide-react";
import { formatList } from "@/i18n/format";
import { useLocale } from "@/i18n/LocaleContext";
import { useMessage } from "@/i18n/useMessage";
import { cn } from "@/shared/utils/cn";
import type { OpenTo, Scope } from "../entry";
import { areaLabel, scopeLabel } from "../labels";

const ICONS = {
  worldwide: Globe,
  varies: Info,
  regions: MapPin,
  unconfirmed: CircleHelp,
} as const satisfies Record<Scope, unknown>;

const STYLES: Record<Scope, string> = {
  worldwide: "border-highlight-edge bg-highlight-tint text-highlight",
  varies: "border-divider bg-surface-raised text-content-muted",
  regions: "border-divider text-content-muted",
  unconfirmed: "border-dashed border-edge text-content-muted",
};

interface OpenToBadgeProps {
  openTo: OpenTo;
  /** Spells the answer out, for when it stands on its own. */
  full?: boolean;
}

export function OpenToBadge({
  openTo,
  full = false,
}: OpenToBadgeProps): React.JSX.Element {
  const t = useMessage();
  const locale = useLocale();
  const Icon = ICONS[openTo.scope];

  function label(): string {
    if (openTo.scope === "regions") {
      const areas = openTo.areas.map((area) => t(areaLabel[area]));
      return t("open.only", { areas: formatList(areas, locale) });
    }
    if (full && openTo.scope === "worldwide") return t("open.worldwide.full");
    return t(scopeLabel[openTo.scope]);
  }

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-code-sm font-medium",
        STYLES[openTo.scope],
      )}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {label()}
    </span>
  );
}
