import { Link, useLocation, type MetaFunction } from "react-router";
import { homePaths } from "@/config/paths";
import { localeFromPath, messages } from "@/i18n/locale";
import { useMessage } from "@/i18n/useMessage";
import { PageShell } from "@/shared/components/PageShell";

export const meta: MetaFunction = ({ location }) => [
  { title: messages[localeFromPath(location.pathname)]["notFound.title"] },
  { name: "robots", content: "noindex" },
];

export default function NotFound(): React.JSX.Element {
  const locale = localeFromPath(useLocation().pathname);
  const t = useMessage();

  return (
    <PageShell paths={homePaths}>
      <div className="px-4 py-16 desk:px-6">
        <h1 className="text-title-lg leading-title-lg font-semibold tracking-title-lg">
          {t("notFound.title")}
        </h1>
        <p className="mt-3 mb-6 text-content-muted">{t("notFound.body")}</p>
        <Link
          prefetch="intent"
          to={homePaths[locale]}
          className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 font-medium text-on-primary hover:bg-primary-hover"
        >
          {t("nav.all")}
        </Link>
      </div>
    </PageShell>
  );
}
