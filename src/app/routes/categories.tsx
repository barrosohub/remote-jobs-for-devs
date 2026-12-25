import {
  Link,
  useLoaderData,
  type LoaderFunctionArgs,
  type MetaFunction,
} from "react-router";
import { categoriesPaths } from "@/config/paths";
import { CATEGORIES, categoryPaths, platformsIn } from "@/features/platforms";
import { loadPlatforms } from "@/features/platforms/platforms.server";
import { localeFromPath, messages, type Locale } from "@/i18n/locale";
import { useMessage } from "@/i18n/useMessage";
import { PageShell } from "@/shared/components/PageShell";
import { pageMeta } from "../seo";

interface CategoriesData {
  locale: Locale;
  /** In the order of CATEGORIES. */
  sizes: number[];
}

export function loader({ request }: LoaderFunctionArgs): CategoriesData {
  const locale = localeFromPath(new URL(request.url).pathname);
  const platforms = loadPlatforms(locale);
  return {
    locale,
    sizes: CATEGORIES.map(
      (category) => platformsIn(category, platforms).length,
    ),
  };
}

export const meta: MetaFunction<typeof loader> = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  const text = messages[locale];
  return pageMeta({
    locale,
    paths: categoriesPaths,
    title: text["categories.meta.title"],
    description: text["categories.meta.description"],
  });
};

export default function CategoriesPage(): React.JSX.Element {
  const { locale, sizes } = useLoaderData<typeof loader>();
  const t = useMessage();

  return (
    <PageShell paths={categoriesPaths}>
      <div className="border-b border-divider bg-surface-panel px-4 py-4">
        <h1 className="text-title-lg leading-title-lg font-semibold tracking-title-lg">
          {t("categories.title")}
        </h1>
        <p className="mt-1.5 text-content-muted">
          {t("categories.description")}
        </p>
      </div>
      <ul>
        {CATEGORIES.map((category, index) => (
          <li key={category.slug.en} className="border-b border-divider">
            <Link
              prefetch="intent"
              to={categoryPaths(category)[locale]}
              className="grid gap-x-6 gap-y-1 px-4 py-4 -outline-offset-2 hover:bg-surface-raised desk:grid-cols-[minmax(0,1fr)_auto] desk:items-center"
            >
              <span className="text-base font-semibold">
                {t(category.title)}
              </span>
              <span className="max-w-[80ch] text-content-muted desk:col-start-1">
                {t(category.description)}
              </span>
              <span className="font-mono text-code-sm font-medium text-content-faint desk:col-start-2 desk:row-span-2 desk:row-start-1">
                {t("list.all", { total: sizes[index] ?? 0 })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
