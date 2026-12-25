import { createContext, useContext } from "react";
import type { Locale } from "./locale";

/** The language of the page. It changes only when the language does. */
export const LocaleContext = createContext<Locale>("en");

export function useLocale(): Locale {
  return useContext(LocaleContext);
}
