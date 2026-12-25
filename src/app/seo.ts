import type { MetaDescriptor } from "react-router";
import { env } from "@/config/env";
import { site } from "@/config/site";
import { LOCALES, type Locale, type LocalizedPaths } from "@/i18n/locale";

interface PageMeta {
  locale: Locale;
  paths: LocalizedPaths;
  title: string;
  description: string;
}

function absolute(path: string): string {
  return new URL(path, env.VITE_SITE_URL).href;
}

export function pageMeta({
  locale,
  paths,
  title,
  description,
}: PageMeta): MetaDescriptor[] {
  const url = absolute(paths[locale]);
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    ...LOCALES.map((option) => ({
      tagName: "link" as const,
      rel: "alternate",
      // The language alone, so it matches readers in every country.
      hrefLang: option,
      href: absolute(paths[option]),
    })),
    {
      tagName: "link",
      rel: "alternate",
      hrefLang: "x-default",
      href: absolute(paths.en),
    },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: absolute("/og.png") },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
