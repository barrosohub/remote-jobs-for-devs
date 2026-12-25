import { ExternalLink } from "lucide-react";
import { FormattedMessage, useIntl } from "react-intl";
import { correctionUrl } from "@/config/site";
import { useMessage } from "@/i18n/useMessage";
import type { PlatformEntry } from "../entry";
import { costLabel, focusLabel, languageLabel, typeLabel } from "../labels";
import { OpenToBadge } from "./OpenToBadge";

interface PlatformDetailsProps {
  platform: PlatformEntry;
}

export function PlatformDetails({
  platform,
}: PlatformDetailsProps): React.JSX.Element {
  const t = useMessage();
  const intl = useIntl();
  const { languages, name, openTo } = platform;
  const facts = [
    [t("facet.type"), t(typeLabel[platform.type])],
    [t("facet.focus"), t(focusLabel[platform.focus])],
    [t("facet.cost"), t(costLabel[platform.candidateCost])],
    [
      t("detail.languages", { count: languages.length }),
      intl.formatList(languages.map((language) => t(languageLabel[language]))),
    ],
  ];

  return (
    <>
      <h2 className="sr-only font-semibold desk:not-sr-only desk:text-title-lg desk:leading-title-lg desk:tracking-title-lg">
        {name}
      </h2>
      <div className="mt-2 hidden desk:block">
        <OpenToBadge openTo={openTo} full />
      </div>
      <Evidence platform={platform} />
      <dl className="mt-4 border-t border-divider text-body-md">
        {facts.map(([term, value]) => (
          <div
            key={term}
            className="flex justify-between gap-6 border-b border-divider py-2.5"
          >
            <dt className="text-content-muted">{term}</dt>
            <dd className="text-right font-medium first-letter:uppercase">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <a
        href={platform.url}
        target="_blank"
        rel="noopener"
        className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 font-medium text-on-primary hover:bg-primary-hover desk:min-h-10"
      >
        {t("detail.visit", { name })}
        <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
        <span className="sr-only">{t("detail.newTab")}</span>
      </a>
      <p className="mt-2 text-center text-body-sm">
        <a
          href={correctionUrl(name)}
          className="inline-block px-2 py-2 text-content-muted underline-offset-4 hover:text-content hover:underline"
        >
          {t("detail.correct")}
        </a>
      </p>
    </>
  );
}

function Evidence({ platform }: PlatformDetailsProps): React.JSX.Element {
  const t = useMessage();
  const { checkedOn, contentLang, openTo } = platform;
  if (openTo.scope === "unconfirmed") {
    return (
      <p className="mt-1 text-content-muted desk:mt-4">
        {t("detail.noSource", { date: checkedOn })}
      </p>
    );
  }

  const { evidence, sourceUrl } = openTo;
  const frame =
    "rounded-sm border border-l-2 border-divider border-l-highlight px-3.5 py-2.5";
  return (
    <>
      <div className="mt-1 desk:mt-4">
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
        <FormattedMessage
          id="detail.source"
          values={{
            host: new URL(sourceUrl).hostname.replace(/^www\./, ""),
            date: checkedOn,
            link: (chunks) => (
              <a
                key="source"
                href={sourceUrl}
                target="_blank"
                rel="noopener"
                className="underline underline-offset-3 hover:text-content"
              >
                {chunks}
                <span className="sr-only"> {t("detail.newTab")}</span>
              </a>
            ),
          }}
        />
      </p>
    </>
  );
}
