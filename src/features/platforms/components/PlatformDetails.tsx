import { ExternalLink, X } from "lucide-react";
import { correctionUrl } from "@/config/site";
import { formatList } from "@/i18n/format";
import { LinkedMessage } from "@/i18n/LinkedMessage";
import { useLocale } from "@/i18n/LocaleContext";
import { useMessage } from "@/i18n/useMessage";
import { track } from "@/shared/analytics";
import { cn } from "@/shared/utils/cn";
import type { PlatformEntry } from "../entry";
import { costLabel, focusLabel, languageLabel, typeLabel } from "../labels";
import { OpenToBadge } from "./OpenToBadge";
import { PlatformIcon } from "./PlatformIcon";

interface PlatformDetailsProps {
  platform: PlatformEntry;
  onClose: React.MouseEventHandler<HTMLButtonElement>;
}

export function PlatformDetails({
  platform,
  onClose,
}: PlatformDetailsProps): React.JSX.Element {
  const t = useMessage();
  const locale = useLocale();
  const { contentLang, description, languages, name, openTo } = platform;
  const facts = [
    [t("facet.type"), t(typeLabel[platform.type])],
    [t("facet.focus"), t(focusLabel[platform.focus])],
    [t("facet.cost"), t(costLabel[platform.candidateCost])],
    [
      t("detail.languages", { count: languages.length }),
      formatList(
        languages.map((language) => t(languageLabel[language])),
        locale,
      ),
    ],
  ];

  return (
    <div>
      <div className="desk:flex desk:items-center desk:gap-3.5">
        <PlatformIcon
          platform={platform}
          className="hidden size-12 desk:flex"
        />
        <h2 className="sr-only font-semibold desk:not-sr-only desk:min-w-0 desk:text-title-lg desk:leading-title-lg desk:tracking-title-lg">
          {name}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("detail.close")}
          className="-mr-2 ml-auto hidden size-9 self-start shrink-0 cursor-pointer items-center justify-center rounded-md text-content-muted hover:bg-surface-raised hover:text-content desk:flex noscript:hidden"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
      {/* On small screens the row right above already says this. */}
      <div className="hidden desk:block">
        <p lang={contentLang} className="mt-3 text-pretty text-content-muted">
          {description}
        </p>
        <Actions platform={platform} className="mt-5" />
        <h3 className="mt-6 mb-2.5 border-t border-divider pt-5 font-semibold">
          {t("facet.open")}
        </h3>
        <OpenToBadge openTo={openTo} full />
      </div>
      <Evidence platform={platform} />
      <dl className="mt-4 border-t border-divider desk:mt-6 desk:grid desk:grid-cols-2 desk:gap-x-6 desk:@xl:grid-cols-4">
        {facts.map(([term, value]) => (
          <div
            key={term}
            className="flex justify-between gap-6 border-b border-divider py-2.5 desk:block desk:py-3"
          >
            <dt className="text-content-muted desk:text-body-sm">{term}</dt>
            <dd className="text-right font-medium first-letter:uppercase desk:mt-0.5 desk:text-left">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <Actions platform={platform} className="mt-5 desk:hidden" />
    </div>
  );
}

/** Drawn twice: first on wide screens, last on small ones. One is hidden. */
function Actions({
  platform,
  className,
}: {
  platform: PlatformEntry;
  className: string;
}): React.JSX.Element {
  const t = useMessage();
  const { name, slug, url } = platform;

  return (
    <div
      className={cn(
        "flex flex-col gap-x-3 gap-y-2 desk:flex-row desk:flex-wrap desk:items-center",
        className,
      )}
    >
      <a
        href={url}
        target="_blank"
        rel="noopener"
        onClick={() => {
          track("platform_visited", { platform: slug });
        }}
        className="flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 font-medium text-on-primary hover:bg-primary-hover desk:min-h-10"
      >
        {t("detail.visit", { name })}
        <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
        <span className="sr-only">{t("detail.newTab")}</span>
      </a>
      <a
        href={correctionUrl(name)}
        className="self-center px-2 py-2 text-body-sm text-content-muted underline-offset-4 hover:text-content hover:underline"
      >
        {t("detail.correct")}
      </a>
    </div>
  );
}

function Evidence({
  platform,
}: {
  platform: PlatformEntry;
}): React.JSX.Element {
  const t = useMessage();
  const { checkedOn, contentLang, openTo } = platform;
  if (openTo.scope === "unconfirmed") {
    return (
      <p className="mt-1 text-content-muted desk:mt-3">
        {t("detail.noSource", { date: checkedOn })}
      </p>
    );
  }

  const { evidence, sourceUrl } = openTo;
  const frame =
    "rounded-sm border border-l-2 border-divider border-l-highlight px-3.5 py-2.5";
  return (
    <>
      <div className="mt-1 desk:mt-3">
        {evidence.quoteLang ? (
          <blockquote
            lang={evidence.quoteLang}
            className={`${frame} italic before:content-['“'] after:content-['”']`}
          >
            {evidence.text}
          </blockquote>
        ) : (
          <p lang={contentLang} className={frame}>
            {evidence.text}
          </p>
        )}
      </div>
      <p className="mt-2 font-mono text-code-sm text-content-muted">
        <LinkedMessage
          id="detail.source"
          values={{
            host: new URL(sourceUrl).hostname.replace(/^www\./, ""),
            date: checkedOn,
          }}
          link={(host) => (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener"
              className="py-1.5 underline underline-offset-3 hover:text-content"
            >
              {host}
              <span className="sr-only"> {t("detail.newTab")}</span>
            </a>
          )}
        />
      </p>
    </>
  );
}
