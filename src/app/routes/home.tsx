import {
  useLoaderData,
  type LoaderFunctionArgs,
  type MetaFunction,
} from "react-router";
import { homePaths } from "@/config/paths";
import { PlatformsPage, type PlatformEntry } from "@/features/platforms";
import { loadPlatforms } from "@/features/platforms/platforms.server";
import { localeFromPath, messages, type Locale } from "@/i18n/locale";
import { useMessage } from "@/i18n/useMessage";
import { pageMeta } from "../seo";

export { samePageData as shouldRevalidate } from "../revalidation";

interface HomeData {
  locale: Locale;
  platforms: PlatformEntry[];
}

/** Runs once per page at build time. */
export function loader({ request }: LoaderFunctionArgs): HomeData {
  const locale = localeFromPath(new URL(request.url).pathname);
  return { locale, platforms: loadPlatforms(locale) };
}

export const meta: MetaFunction<typeof loader> = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  const text = messages[locale];
  return pageMeta({
    locale,
    paths: homePaths,
    title: text["home.meta.title"],
    description: text["home.meta.description"],
  });
};

export default function Home(): React.JSX.Element {
  const { locale, platforms } = useLoaderData<typeof loader>();
  const t = useMessage();

  return (
    <PlatformsPage
      // The two languages share this route module but not their filters.
      key={locale}
      paths={homePaths}
      title={t("home.headline")}
      intro={<p>{t("home.intro", { count: platforms.length })}</p>}
      platforms={platforms}
    />
  );
}
