import { LOCALES, type Locale } from "./locale";

const STORAGE_KEY = "locale";

/** Remembers a language picked by hand, which wins over the browser's. */
export function rememberLocale(locale: Locale): void {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Storage can be blocked. Detection then stays off, see below.
  }
}

/**
 * Inline script for the document head. A page without a language in its address
 * is the English one; this sends the reader to the same page in the first
 * language of their browser that the site has. Nothing happens when English
 * comes first, when no language matches, or after a choice by hand. If storage
 * is blocked the script stops, because a choice could never be remembered.
 */
export const detectLocaleScript = `try{if(!localStorage.getItem(${JSON.stringify(STORAGE_KEY)})&&document.documentElement.lang==="en-US"){const l=navigator.languages.map(t=>t.slice(0,2).toLowerCase()).find(t=>${JSON.stringify(LOCALES)}.includes(t));const a=l&&l!=="en"&&document.querySelector('link[rel="alternate"][hreflang="'+l+'"]');if(a)location.replace(new URL(a.href).pathname+location.search+location.hash)}}catch{}`;
