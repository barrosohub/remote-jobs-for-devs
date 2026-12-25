import type { MetaDescriptor } from "react-router";
import { env } from "@/config/env";
import { site } from "@/config/site";
import type { PlatformEntry } from "@/features/platforms";
import { languageTag, type Locale } from "@/i18n/locale";

interface ListPage {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  platforms: readonly Pick<PlatformEntry, "name" | "url" | "verifiedAt">[];
  /** The pages above this one, from the home page down. Empty at home. */
  parents?: readonly { name: string; path: string }[];
}

function absolute(path: string): string {
  return new URL(path, env.VITE_SITE_URL).href;
}

/**
 * Describes a list page to search engines, with what the page already shows.
 * WebSite sets the site name in Google and BreadcrumbList the trail above the
 * title. The rest is plain meaning and promises no special result.
 */
export function listPageData({
  locale,
  path,
  title,
  description,
  platforms,
  parents = [],
}: ListPage): MetaDescriptor {
  const url = absolute(path);
  const websiteId = `${absolute("/")}#website`;
  return {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": websiteId,
          name: site.name,
          url: absolute("/"),
          sameAs: site.repositoryUrl,
        },
        {
          "@type": "CollectionPage",
          "@id": url,
          url,
          name: title,
          description,
          inLanguage: languageTag[locale],
          isPartOf: { "@id": websiteId },
          // The day the newest answer was checked. The sitemap repeats it.
          dateModified: platforms
            .map(({ verifiedAt }) => verifiedAt)
            .sort()
            .at(-1),
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: platforms.length,
            itemListElement: platforms.map((platform, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: platform.name,
              url: platform.url,
            })),
          },
        },
        ...(parents.length > 0
          ? [
              {
                "@type": "BreadcrumbList",
                itemListElement: [...parents, { name: title, path }].map(
                  (step, index) => ({
                    "@type": "ListItem",
                    position: index + 1,
                    name: step.name,
                    item: absolute(step.path),
                  }),
                ),
              },
            ]
          : []),
      ],
    },
  };
}
