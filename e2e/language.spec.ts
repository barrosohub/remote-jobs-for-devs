import { expect, test } from "./fixtures";

for (const [locale, path, lang] of [
  ["pt-BR", "/pt/", "pt-BR"],
  ["es-MX", "/es/", "es"],
  ["fr-FR", "/", "en-US"],
] as const) {
  test.describe(`with the browser in ${locale}`, () => {
    test.use({ locale });

    test(`opens the ${lang} interface`, async ({ page }) => {
      await page.goto("/?region=europe");
      await expect(page).toHaveURL(new RegExp(`${path}\\?region=europe$`));
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
    });
  });
}

test.describe("with a language picked by hand", () => {
  test.use({ locale: "pt-BR" });

  test("stops following the browser", async ({ page }) => {
    await page.goto("/categories/free/");
    await expect(page).toHaveURL(/\/pt\/categorias\/gratis\/$/);
    await page.getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/\/categories\/free\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
    await page.reload();
    await expect(page).toHaveURL(/\/categories\/free\/$/);
  });
});
