import en from "./en.json" with { type: "json" };
import es from "./es.json" with { type: "json" };
import pt from "./pt.json" with { type: "json" };

export type Locale = "en" | "pt" | "es";
export type MessageId = keyof typeof en;

/** The first one is the default and lives at the root of the site. */
export const LOCALES = ["en", "pt", "es"] as const satisfies readonly Locale[];

/** A missing key in any file fails the type check. */
export const messages: Record<Locale, Record<MessageId, string>> = {
  en,
  pt,
  es,
};

/** BCP 47 tags for `lang` and Intl. */
export const languageTag: Record<Locale, string> = {
  en: "en-US",
  pt: "pt-BR",
  es: "es",
};

export const localeName: Record<Locale, string> = {
  en: "English",
  pt: "Português",
  es: "Español",
};

export function localeFromPath(pathname: string): Locale {
  const [, first] = pathname.split("/");
  return LOCALES.find((locale) => locale === first) ?? "en";
}

/** The same page in each language. */
export type LocalizedPaths = Record<Locale, string>;
