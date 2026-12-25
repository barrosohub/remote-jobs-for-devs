import { makePlatform } from "@/test/platforms";
import { toEntry } from "./entry";
import { monogram } from "./monogram";

describe("toEntry", () => {
  const platform = makePlatform({
    openTo: {
      scope: "varies",
      sourceUrl: "https://example.com/faq",
      evidence: {
        note: {
          en: "Each job says it.",
          pt: "Cada vaga diz.",
        },
      },
    },
  });

  it("shows content in Portuguese only on Portuguese pages", () => {
    expect(toEntry(platform, "pt")).toMatchObject({
      description: "Site de vagas remotas em tecnologia.",
      openTo: { evidence: { text: "Cada vaga diz." } },
      checkedOn: "24/12/2026",
    });
    expect(toEntry(platform, "es")).toMatchObject({
      description: "Job board for remote tech roles.",
      contentLang: "en",
      openTo: { evidence: { text: "Each job says it." } },
      checkedOn: "24/12/2026",
    });
    expect(toEntry(platform, "en").checkedOn).toBe("Dec 24, 2026");
  });

  it("keeps a quote as it was written, with its language", () => {
    const quoted = makePlatform({
      openTo: {
        scope: "regions",
        areas: ["BR"],
        sourceUrl: "https://example.com/faq",
        evidence: { quote: "Vagas para o Brasil.", lang: "pt" },
      },
    });
    expect(toEntry(quoted, "en").openTo).toMatchObject({
      areas: ["BR"],
      evidence: { text: "Vagas para o Brasil.", quoteLang: "pt" },
    });
  });
});

describe("monogram", () => {
  it.each([
    ["Himalayas", "HI"],
    ["Gun.io", "GU"],
    ["We Work Remotely", "WW"],
  ])("turns %s into %s", (name, expected) => {
    expect(monogram(name)).toBe(expected);
  });
});
