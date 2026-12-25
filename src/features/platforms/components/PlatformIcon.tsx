import { cn } from "@/shared/utils/cn";
import type { PlatformEntry } from "../entry";
import { monogram } from "../monogram";

interface PlatformIconProps {
  platform: Pick<PlatformEntry, "icon" | "name">;
  className?: string;
}

/** The platform's own icon, or its initials. The name is always next to it. */
export function PlatformIcon({
  platform: { icon, name },
  className,
}: PlatformIconProps): React.JSX.Element {
  const frame = cn(
    "size-9 shrink-0 rounded-md border border-divider",
    className,
  );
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
        "flex items-center justify-center bg-surface-raised font-mono text-code-sm font-medium text-content-muted",
        frame,
      )}
    >
      {monogram(name)}
    </span>
  );
}
