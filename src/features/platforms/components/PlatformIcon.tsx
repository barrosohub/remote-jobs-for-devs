import { cn } from "@/shared/utils/cn";
import type { PlatformEntry } from "../entry";
import { monogram } from "../monogram";

interface PlatformIconProps {
  platform: Pick<PlatformEntry, "icon" | "name">;
  /** Size and placement. Sets `size-*` and, if it hides the icon, `hidden`. */
  className: string;
}

/** The platform's own icon, or its initials. The name is always next to it. */
export function PlatformIcon({
  platform: { icon, name },
  className,
}: PlatformIconProps): React.JSX.Element {
  const frame = cn("shrink-0 rounded-md border border-divider", className);
  return icon ? (
    <img
      src={icon}
      alt=""
      width={96}
      height={96}
      loading="lazy"
      decoding="async"
      className={frame}
    />
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        "items-center justify-center bg-surface-raised font-mono text-code-sm font-medium text-content-muted",
        frame,
      )}
    >
      {monogram(name)}
    </span>
  );
}
