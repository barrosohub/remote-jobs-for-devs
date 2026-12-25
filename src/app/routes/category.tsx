import {
  Link,
  useLoaderData,
  type LoaderFunctionArgs,
  type MetaFunction,
} from "react-router";
import { categoriesPaths, homePaths } from "@/config/paths";
import { site } from "@/config/site";
import {
  CATEGORIES,
  categoryPaths,
  PlatformsPage,
  platformsIn,
  type Category,
  type PlatformEntry,
} from "@/features/platforms";
import { loadPlatforms } from "@/features/platforms/platforms.server";
import { localeFromPath, messages, type Locale } from "@/i18n/locale";
import { useMessage } from "@/i18n/useMessage";
import { pageMeta } from "../seo";
import { listPageData } from "../structured-data";

export { samePageData as shouldRevalidate } from "../revalidation";

interface CategoryData {
  locale: Locale;
  slug: string;
  platforms: PlatformEntry[];
}

function findCategory(locale: Locale, slug: string | undefined): Category {
  const category = CATEGORIES.find((item) => item.slug[locale] === slug);
  if (!category) throw new Error(`Unknown category: ${String(slug)}`);
  return category;
}

export function loader({ params, request }: LoaderFunctionArgs): CategoryData {
  const locale = localeFromPath(new URL(request.url).pathname);
  const category = findCategory(locale, params.slug);
  return {
    locale,
    slug: category.slug[locale],
    platforms: platformsIn(category, loadPlatforms(locale)),
  };
}

export const meta: MetaFunction<typeof loader> = ({
  loaderData,
  location,
  params,
}) => {
  const locale = localeFromPath(location.pathname);
  const category = findCategory(locale, params.slug);
  const text = messages[locale];
  const paths = categoryPaths(category);
  const title = text[category.title];
  const description = text[category.description];
  return [
    ...pageMeta({
      locale,
      paths,
      title: text["category.meta.title"].replace("{title}", title),
      description,
    }),
    listPageData({
      locale,
      path: paths[locale],
      title,
      description,
      platforms: loaderData?.platforms ?? [],
      parents: [
        { name: site.name, path: homePaths[locale] },
        { name: text["categories.title"], path: categoriesPaths[locale] },
      ],
    }),
  ];
};

export default function CategoryPage(): React.JSX.Element {
  const { locale, platforms, slug } = useLoaderData<typeof loader>();
  const t = useMessage();
  const category = findCategory(locale, slug);

  return (
    <PlatformsPage
      key={`${locale}/${slug}`}
      paths={categoryPaths(category)}
      title={t(category.title)}
      intro={
        <p>
          {t(category.intro)}{" "}
          <Link
            prefetch="intent"
            to={homePaths[locale]}
            className="text-highlight underline underline-offset-3"
          >
            {t("nav.all")}
          </Link>
        </p>
      }
      platforms={platforms}
    />
  );
}
