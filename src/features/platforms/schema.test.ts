import { makePlatform } from "@/test/platforms";
import { platformSchema, type Platform } from "./schema";

const sourceUrl = "https://example.com/faq";
const evidence = { quote: "Open to people from any country.", lang: "en" };

function record(overrides = {}): object {
  const platform: Partial<Platform> = makePlatform();
  delete platform.slug;
  return { ...platform, ...overrides };
}

describe("platformSchema", () => {
  it.each([
    ["an unconfirmed answer", { openTo: { scope: "unconfirmed" } }],
    ["a quote", { openTo: { scope: "worldwide", sourceUrl, evidence } }],
    [
      "a country",
      { openTo: { scope: "regions", areas: ["BR"], sourceUrl, evidence } },
    ],
  ])("accepts %s", (_case, overrides) => {
    expect(platformSchema.safeParse(record(overrides)).success).toBe(true);
  });

  it.each([
    ["a confirmed answer without a source", { openTo: { scope: "varies" } }],
    [
      "a region answer without areas",
      { openTo: { scope: "regions", areas: [], sourceUrl, evidence } },
    ],
    [
      "an unknown area",
      { openTo: { scope: "regions", areas: ["XX"], sourceUrl, evidence } },
    ],
    [
      "a note in one language only",
      {
        openTo: {
          scope: "varies",
          sourceUrl,
          evidence: { note: { en: "Each listing shows a location." } },
        },
      },
    ],
    ["a plain http link", { url: "http://example.com" }],
    ["an unknown field", { rating: 5 }],
    ["an impossible date", { verifiedAt: "2026-02-31" }],
    [
      "a description that would not fit the row",
      {
        description: {
          en: "x".repeat(91),
          pt: "x".repeat(20),
        },
      },
    ],
  ])("rejects %s", (_case, overrides) => {
    expect(platformSchema.safeParse(record(overrides)).success).toBe(false);
  });
});
