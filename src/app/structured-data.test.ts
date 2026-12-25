import { samplePlatforms } from "@/test/platforms";
import { listPageData } from "./structured-data";

vi.mock("@/config/env", () => ({
  env: { VITE_SITE_URL: "https://example.org" },
}));

const page = {
  locale: "pt",
  path: "/pt/categorias/gratis/",
  title: "Grátis",
  description: "Sem pagar.",
  platforms: samplePlatforms,
} as const;

describe("listPageData", () => {
  it("lists what the page shows, with absolute addresses", () => {
    expect(listPageData(page)).toMatchObject({
      "script:ld+json": {
        "@graph": [
          { "@type": "WebSite", url: "https://example.org/" },
          {
            "@type": "CollectionPage",
            url: "https://example.org/pt/categorias/gratis/",
            inLanguage: "pt-BR",
            dateModified: "2026-12-24",
            mainEntity: {
              numberOfItems: 3,
              itemListElement: [
                { position: 1, name: "Alfa" },
                { position: 2, name: "Bravo" },
                { position: 3, name: "Charlie" },
              ],
            },
          },
        ],
      },
    });
  });

  it("ends the breadcrumb on the page itself", () => {
    const data = listPageData({
      ...page,
      parents: [{ name: "Remote Jobs for Devs", path: "/pt/" }],
    });
    expect(data).toMatchObject({
      "script:ld+json": {
        "@graph": [
          {},
          {},
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { position: 1, item: "https://example.org/pt/" },
              { position: 2, name: "Grátis" },
            ],
          },
        ],
      },
    });
  });
});
