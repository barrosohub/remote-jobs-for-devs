import { toEntry, type PlatformEntry } from "@/features/platforms/entry";
import type { Platform } from "@/features/platforms/schema";

export function makePlatform(overrides: Partial<Platform> = {}): Platform {
  return {
    slug: "example",
    name: "Example",
    url: "https://example.com/jobs",
    type: "job-board",
    openTo: { scope: "unconfirmed" },
    focus: "tech",
    candidateCost: "free",
    languages: ["en"],
    description: {
      en: "Job board for remote tech roles.",
      pt: "Site de vagas remotas em tecnologia.",
    },
    verifiedAt: "2026-12-24",
    ...overrides,
  };
}

const sourceUrl = "https://www.example.com/faq";

export const samplePlatforms: PlatformEntry[] = [
  makePlatform({
    slug: "alfa",
    name: "Alfa",
    openTo: {
      scope: "worldwide",
      sourceUrl,
      evidence: { quote: "Open to people from any country.", lang: "en" },
    },
    focus: "dev",
    description: {
      en: "Programming roles, with a résumé review.",
      pt: "Seleção de vagas de programação.",
    },
  }),
  makePlatform({
    slug: "bravo",
    name: "Bravo",
    type: "talent-marketplace",
    openTo: {
      scope: "regions",
      areas: ["BR", "europe"],
      sourceUrl,
      evidence: {
        note: {
          en: "The page lists Brazil and Europe.",
          pt: "A página lista Brasil e Europa.",
        },
      },
    },
    candidateCost: "paid",
  }),
  makePlatform({ slug: "charlie", name: "Charlie" }),
].map((platform) => toEntry(platform, "en"));
