import { formatList, formatMessage } from "./format";
import { languageTag, LOCALES, messages } from "./locale";

const VALUES = ["areas", "count", "date", "host", "name", "shown", "total"];

describe("formatMessage", () => {
  it("fills values and picks the plural", () => {
    const text = "{shown} of {total, plural, one {# row} other {# rows}}";
    expect(formatMessage(text, { shown: 0, total: 1 }, "en")).toBe(
      "0 of 1 row",
    );
    expect(formatMessage(text, { shown: 2, total: 9 }, "en")).toBe(
      "2 of 9 rows",
    );
  });

  it("prefers an exact count and leaves inserted text alone", () => {
    const text = "{count, plural, =0 {None} other {Some (#)}}: {name}";
    expect(formatMessage(text, { count: 0, name: "{x}" }, "en")).toBe(
      "None: {x}",
    );
  });

  it("fails on a missing value instead of showing the placeholder", () => {
    expect(() => formatMessage("Visit {name}", {}, "en")).toThrow("name");
  });

  it.each(LOCALES)("understands every text in %s", (locale) => {
    const values = Object.fromEntries(VALUES.map((name) => [name, 2]));
    for (const text of Object.values(messages[locale])) {
      expect(formatMessage(text, values, locale)).not.toMatch(/[{}#]/);
    }
  });

  it.each(LOCALES)("counts like Intl.PluralRules in %s", (locale) => {
    const rules = new Intl.PluralRules(languageTag[locale]);
    for (let count = 0; count <= 200; count++) {
      expect(
        formatMessage(
          "{count, plural, one {one} other {other}}",
          { count },
          locale,
        ),
      ).toBe(rules.select(count));
    }
  });
});

describe("formatList", () => {
  it.each(LOCALES)("joins like Intl.ListFormat in %s", (locale) => {
    const list = new Intl.ListFormat(languageTag[locale]);
    for (const items of [[], ["A"], ["A", "B"], ["A", "B", "C"]]) {
      expect(formatList(items, locale)).toBe(list.format(items));
    }
  });
});
