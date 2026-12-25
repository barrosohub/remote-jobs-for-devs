import { useId } from "react";
import { Link, useLocation } from "react-router";
import { localeFromPath } from "@/i18n/locale";
import { useMessage } from "@/i18n/useMessage";
import { CATEGORIES, categoryPaths } from "../categories";

/** The shorter lists, after the last row. Only these links lead to them. */
export function CategoryLinks(): React.JSX.Element {
  const t = useMessage();
  const titleId = useId();
  const { pathname } = useLocation();
  const locale = localeFromPath(pathname);

  return (
    <nav aria-labelledby={titleId} className="px-4 py-6">
      <h2 id={titleId} className="font-semibold">
        {t("categories.title")}
      </h2>
      <ul className="mt-2">
        {CATEGORIES.map((category) => {
          const path = categoryPaths(category)[locale];
          return path === pathname ? null : (
            <li key={path}>
              <Link
                prefetch="intent"
                to={path}
                className="flex min-h-11 items-center text-content-muted underline-offset-4 hover:text-content hover:underline desk:min-h-8"
              >
                {t(category.title)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
