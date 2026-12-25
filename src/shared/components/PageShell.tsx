import { Code, Menu } from "lucide-react";
import { FormattedMessage } from "react-intl";
import { Link, useLocation } from "react-router";
import { homePaths } from "@/config/paths";
import { site } from "@/config/site";
import {
  languageTag,
  localeFromPath,
  localeName,
  LOCALES,
  type Locale,
  type LocalizedPaths,
} from "@/i18n/locale";
import { rememberLocale } from "@/i18n/detection";
import { useMessage } from "@/i18n/useMessage";
import { capture } from "@/shared/posthog";
import { cn } from "@/shared/utils/cn";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

interface PageShellProps {
  /** This page in each language, for the language links. */
  paths: LocalizedPaths;
  search?: React.ReactNode;
  children: React.ReactNode;
}

export function PageShell({
  paths,
  search,
  children,
}: PageShellProps): React.JSX.Element {
  const t = useMessage();
  const { pathname } = useLocation();
  const locale = localeFromPath(pathname);

  return (
    <div className="flex min-h-dvh flex-col desk:h-dvh">
      <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b border-divider bg-surface pr-1 pl-4 desk:gap-6 desk:pr-4">
        {search !== undefined && (
          <a
            href="#platforms"
            className="absolute top-1.5 left-2 z-30 -translate-y-16 rounded-md bg-primary px-3 py-2 font-medium text-on-primary focus:translate-y-0"
          >
            {t("nav.skip")}
          </a>
        )}
        <Link
          prefetch="intent"
          to={homePaths[locale]}
          className="flex items-center gap-2 text-base font-semibold tracking-tight whitespace-nowrap"
        >
          <BrandMark />
          {site.name}
        </Link>
        {search !== undefined && (
          <div className="hidden w-72 desk:block">{search}</div>
        )}
        <div className="ml-auto flex items-center gap-1">
          <nav
            aria-label={t("nav.main")}
            className="hidden items-center gap-1 text-body-sm font-medium desk:flex"
          >
            <SuggestLink />
            <span
              aria-hidden="true"
              className="mx-1.5 h-4 border-l border-divider"
            />
            <LanguageLinks locale={locale} paths={paths} compact />
          </nav>
          <ThemeToggle />
          {/* The key closes the menu when a link opens another page. */}
          <details key={pathname} className="desk:hidden">
            <summary
              aria-label={t("site.menu")}
              className="flex size-11 cursor-pointer items-center justify-center rounded-md text-content-muted"
            >
              <Menu aria-hidden="true" className="size-5" />
            </summary>
            <nav
              aria-label={t("nav.main")}
              className="absolute inset-x-0 top-12 grid border-b border-divider bg-surface-panel p-2 text-base shadow-lg"
            >
              <SuggestLink />
              <span
                aria-hidden="true"
                className="mx-3 my-2 border-t border-divider"
              />
              <LanguageLinks locale={locale} paths={paths} />
            </nav>
          </details>
        </div>
      </header>
      <main className="flex-1 desk:min-h-0 desk:overflow-y-auto">
        {children}
      </main>
      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-divider px-4 py-5 text-body-sm text-content-muted desk:py-2">
        <a
          href={site.repositoryUrl}
          onClick={() => {
            capture("repository_link_clicked");
          }}
          className="flex min-h-6 items-center gap-2 underline-offset-4 hover:text-content hover:underline"
        >
          <Code aria-hidden="true" className="size-4" />
          {t("footer.source")}
        </a>
        <p>
          <FormattedMessage
            id="footer.donate"
            values={{
              link: (chunks) => (
                <a
                  key="donate"
                  href={site.donateUrl}
                  onClick={() => {
                    capture("donate_link_clicked");
                  }}
                  className="font-medium text-highlight underline underline-offset-3"
                >
                  {chunks}
                </a>
              ),
            }}
          />
        </p>
        <p>{t("footer.note")}</p>
      </footer>
    </div>
  );
}

const linkStyle =
  "flex min-h-11 items-center rounded-md px-3 text-content-muted hover:bg-surface-raised hover:text-content aria-[current=page]:text-content desk:min-h-8 desk:px-2.5";

function SuggestLink(): React.JSX.Element {
  const t = useMessage();
  return (
    <a
      href={site.suggestUrl}
      onClick={() => {
        capture("platform_suggestion_clicked");
      }}
      className={linkStyle}
    >
      {t("nav.suggest")}
    </a>
  );
}

interface LanguageLinksProps {
  locale: Locale;
  paths: LocalizedPaths;
  /** Shows the code and keeps the full name for assistive technology. */
  compact?: boolean;
}

function LanguageLinks({
  locale,
  paths,
  compact = false,
}: LanguageLinksProps): React.JSX.Element[] {
  return LOCALES.map((option) => (
    <Link
      prefetch="intent"
      key={option}
      to={paths[option]}
      lang={languageTag[option]}
      hrefLang={option}
      onClick={() => {
        rememberLocale(option);
        if (option !== locale) {
          capture("language_changed", {
            from_language: locale,
            to_language: option,
          });
        }
      }}
      aria-current={option === locale ? "page" : undefined}
      className={cn(
        linkStyle,
        "aria-[current=page]:font-semibold",
        compact && "font-mono text-code-sm uppercase desk:px-1.5",
      )}
    >
      {compact ? (
        <>
          <span aria-hidden="true">{option}</span>
          <span className="sr-only">{localeName[option]}</span>
        </>
      ) : (
        localeName[option]
      )}
    </Link>
  ));
}
