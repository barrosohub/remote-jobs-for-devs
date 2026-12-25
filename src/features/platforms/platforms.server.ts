import type { Locale } from "@/i18n/locale";
import { toEntry, type PlatformEntry } from "./entry";
import { platformSchema } from "./schema";
import { compareByName } from "./sort";

const files = import.meta.glob<unknown>("/data/platforms/*.json", {
  eager: true,
  import: "default",
});

// Served from this site: a reader's visit is never announced to the platforms.
// Not inlined, because the security policy refuses data: images.
const icons = import.meta.glob<string>("/data/icons/*.webp", {
  eager: true,
  import: "default",
  query: "?url&no-inline",
});

/** Runs at build time only: the pages ship the result, not this module. */
export function loadPlatforms(locale: Locale): PlatformEntry[] {
  return Object.entries(files)
    .map(([path, content]) => {
      const slug = path.slice(path.lastIndexOf("/") + 1, -".json".length);
      const parsed = platformSchema.safeParse(content);
      if (!parsed.success) {
        throw new Error(`Invalid ${path}: ${parsed.error.message}`);
      }
      return toEntry(
        { slug, ...parsed.data },
        locale,
        icons[`/data/icons/${slug}.webp`],
      );
    })
    .sort(compareByName);
}
