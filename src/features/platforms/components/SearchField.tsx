import { Search } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { useMessage } from "@/i18n/useMessage";
import { useHydrated } from "@/shared/hooks/useHydrated";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({
  value,
  onChange,
}: SearchFieldProps): React.JSX.Element {
  const t = useMessage();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const ready = useHydrated();
  const isMac = ready && navigator.userAgent.includes("Mac");

  useEffect(() => {
    function focusSearch(event: KeyboardEvent): void {
      if (event.key.toLowerCase() !== "k") return;
      if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) {
        return;
      }
      // The page has one field per layout and only one of them is displayed.
      if (!input.current?.checkVisibility()) return;
      event.preventDefault();
      input.current.focus();
      input.current.select();
    }
    window.addEventListener("keydown", focusSearch);
    return () => {
      window.removeEventListener("keydown", focusSearch);
    };
  }, []);

  return (
    <div role="search" className="relative">
      <label htmlFor={id} className="sr-only">
        {t("search.label")}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-content-muted"
      />
      <input
        ref={input}
        id={id}
        type="search"
        value={value}
        // Text typed before the page is interactive would be lost.
        disabled={!ready}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        placeholder={t("search.label")}
        autoComplete="off"
        aria-keyshortcuts="Control+K Meta+K"
        className="h-11 w-full rounded-md border border-edge bg-surface-field pr-3 pl-9 text-base placeholder:text-content-faint desk:h-8 desk:pr-16 desk:text-body-md"
      />
      <kbd
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-1.5 hidden -translate-y-1/2 rounded-sm border border-divider bg-surface-raised px-1.5 py-px font-mono text-code-sm font-medium text-content-muted desk:block"
      >
        {isMac ? "⌘ K" : "Ctrl K"}
      </kbd>
    </div>
  );
}
