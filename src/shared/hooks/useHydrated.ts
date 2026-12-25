import { useSyncExternalStore } from "react";

function subscribe(): () => void {
  return () => undefined;
}

/** False in the prerendered HTML and the first client render, true after. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
