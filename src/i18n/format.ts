import type { Locale } from "./locale.ts";

export type Values = Record<string, string | number>;

/**
 * Which counts take the singular, as Intl.PluralRules has it. Loading the real
 * one, or a message library, takes a phone longer than the rest of the page.
 */
const isSingular: Record<Locale, (count: number) => boolean> = {
  en: (count) => count === 1,
  pt: (count) => count === 0 || count === 1,
  es: (count) => count === 1,
};

const PLACEHOLDER =
  /\{(\w+)(?:, plural,((?: (?:=\d+|one|other) \{[^{}]*\})+))?\}/g;
const OPTION = /(=\d+|one|other) \{([^{}]*)\}/g;

/**
 * Fills a text in the ICU message format. It knows `{name}` and
 * `{count, plural, =0 {...} one {...} other {...}}`, with `#` for the count.
 */
export function formatMessage(
  text: string,
  values: Values,
  locale: Locale,
): string {
  return text.replace(PLACEHOLDER, (_, name: string, plural?: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`Missing value: ${name}`);
    if (!plural) return String(value);
    const count = Number(value);
    const options = new Map(
      [...plural.matchAll(OPTION)].map(([, key, option]) => [key, option]),
    );
    const chosen =
      options.get(`=${String(count)}`) ??
      (isSingular[locale](count) ? options.get("one") : undefined) ??
      options.get("other") ??
      "";
    return chosen.replaceAll("#", String(count));
  });
}

const LAST_SEPARATOR: Record<Locale, [pair: string, longer: string]> = {
  en: [" and ", ", and "],
  pt: [" e ", " e "],
  es: [" y ", " y "],
};

/** Joins a list as a sentence does, like Intl.ListFormat. */
export function formatList(items: readonly string[], locale: Locale): string {
  if (items.length < 2) return items.join("");
  const [pair, longer] = LAST_SEPARATOR[locale];
  const start = items.slice(0, -1).join(", ");
  return `${start}${items.length === 2 ? pair : longer}${String(items.at(-1))}`;
}
