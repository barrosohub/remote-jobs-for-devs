import type { ShouldRevalidateFunctionArgs } from "react-router";

/** Filters only change the query string, so the page data stays the same. */
export function samePageData({
  currentUrl,
  nextUrl,
}: ShouldRevalidateFunctionArgs): boolean {
  return currentUrl.pathname !== nextUrl.pathname;
}
