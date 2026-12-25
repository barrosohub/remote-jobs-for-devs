// @vitest-environment jsdom
import { detectLocaleScript, rememberLocale } from "./detection";
import { localeFromPath, LOCALES, messages } from "./locale";

describe("messages", () => {
  it.each(LOCALES)("has every key in %s", (locale) => {
    expect(Object.keys(messages[locale])).toEqual(Object.keys(messages.en));
  });
});

describe("localeFromPath", () => {
  it.each([
    ["/", "en"],
    ["/categories/free/", "en"],
    ["/pt", "pt"],
    ["/pt/", "pt"],
    ["/pt/categorias/gratis/", "pt"],
    ["/es/categorias/", "es"],
    ["/ptolemy", "en"],
    ["/essays/", "en"],
  ])("maps %s to %s", (path, locale) => {
    expect(localeFromPath(path)).toBe(locale);
  });
});

describe("detectLocaleScript", () => {
  const replace = vi.fn();

  function run(languages: string[], lang = "en-US"): void {
    document.documentElement.lang = lang;
    document.head.innerHTML = ["en", "pt", "es"]
      .map(
        (locale) =>
          `<link rel="alternate" hreflang="${locale}" href="https://site.test/${locale}/">`,
      )
      .join("");
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const detect = new Function(
      "navigator",
      "location",
      detectLocaleScript,
    ) as (navigator: object, location: object) => void;
    detect({ languages }, { replace, search: "?q=react", hash: "" });
  }

  beforeEach(() => {
    replace.mockReset();
    localStorage.clear();
  });

  it.each([
    [["pt-PT", "en"], "/pt/?q=react"],
    [["es-MX"], "/es/?q=react"],
    [["fr-FR", "es"], "/es/?q=react"],
  ])("sends %j to %s", (languages, target) => {
    run(languages);
    expect(replace).toHaveBeenCalledWith(target);
  });

  it.each([[["fr-FR", "de"]], [["en-GB", "pt-BR"]], [[]]])(
    "stays in English for %j",
    (languages) => {
      run(languages);
      expect(replace).not.toHaveBeenCalled();
    },
  );

  it("leaves a page with a language in its address alone", () => {
    run(["es"], "pt-BR");
    expect(replace).not.toHaveBeenCalled();
  });

  it("respects a language picked by hand", () => {
    rememberLocale("en");
    run(["pt-BR"]);
    expect(replace).not.toHaveBeenCalled();
  });
});
