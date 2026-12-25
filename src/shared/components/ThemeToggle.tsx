import { Moon, Sun } from "lucide-react";
import { useMessage } from "@/i18n/useMessage";
import { capture, log } from "@/shared/posthog";

export const THEME_STORAGE_KEY = "theme";

function toggleTheme(): void {
  const root = document.documentElement;
  const current =
    root.dataset.theme ??
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  capture("theme_changed", { theme: next });
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Storage can be blocked. The theme then lasts until the page reloads.
    log("warn", "theme preference not saved");
  }
}

/** CSS picks the icon, because the prerendered page cannot know the theme. */
export function ThemeToggle(): React.JSX.Element {
  const label = useMessage()("nav.theme");

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="flex size-11 cursor-pointer items-center justify-center rounded-md text-content-muted hover:bg-surface-raised hover:text-content desk:size-8"
    >
      <Sun aria-hidden="true" className="size-4.5 dark:hidden" />
      <Moon aria-hidden="true" className="hidden size-4.5 dark:block" />
    </button>
  );
}
