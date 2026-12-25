import { IntlProvider } from "react-intl";
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  type LinksFunction,
} from "react-router";
import { env } from "@/config/env";
import { detectLocaleScript } from "@/i18n/detection";
import { languageTag, localeFromPath, messages } from "@/i18n/locale";
import { THEME_STORAGE_KEY } from "@/shared/components/ThemeToggle";
import "./app.css";

/** Runs before the first paint, so a saved theme does not flash. */
const applySavedTheme = `try{const t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`;

export const links: LinksFunction = () => [
  {
    rel: "preload",
    href: "/fonts/inter-latin.woff2",
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

export function Layout({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const locale = localeFromPath(useLocation().pathname);

  return (
    // The saved theme is an attribute the prerendered page does not have.
    <html lang={languageTag[locale]} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="release" content={env.VITE_APP_RELEASE} />
        {!env.VITE_ALLOW_INDEXING && (
          <meta name="robots" content="noindex, nofollow" />
        )}
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
        <Meta />
        {/* After the links to the other languages, which it reads. */}
        <script dangerouslySetInnerHTML={{ __html: detectLocaleScript }} />
        <Links />
      </head>
      <body>
        <IntlProvider
          locale={languageTag[locale]}
          defaultLocale="en-US"
          messages={messages[locale]}
        >
          {children}
        </IntlProvider>
        <ScrollRestoration />
        <Scripts />
        {env.VITE_CF_ANALYTICS_TOKEN && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({
              token: env.VITE_CF_ANALYTICS_TOKEN,
            })}
          />
        )}
      </body>
    </html>
  );
}

export default function App(): React.JSX.Element {
  return <Outlet />;
}

export function ErrorBoundary(): React.JSX.Element {
  const text = messages[localeFromPath(useLocation().pathname)];

  return (
    <main className="px-4 py-16">
      <h1 className="text-title-lg font-semibold">{text["error.title"]}</h1>
      <p className="mt-3">{text["error.body"]}</p>
    </main>
  );
}
