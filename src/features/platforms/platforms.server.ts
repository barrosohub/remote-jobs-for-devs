import type { Locale } from "@/i18n/locale";
import { toEntry, type PlatformEntry } from "./entry";
import { platformSchema } from "./schema";
import { compareByName } from "./sort";

const files = import.meta.glob<unknown>("/data/platforms/*.json", {
  eager: true,
  import: "default",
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
      return toEntry({ slug, ...parsed.data }, locale);
    })
    .sort(compareByName);
}
