import { expect, test } from "@playwright/test";

for (const [path, title, action] of [
  ["/no-such-page", "Page not found", "See all platforms"],
  ["/pt/nao-existe", "Página não encontrada", "Ver todas as plataformas"],
  ["/es/no-existe", "Página no encontrada", "Ver todas las plataformas"],
] as const) {
  test(`answers ${path} with a real 404 and a way back`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.locator("script")).toHaveCount(0);
    await page.getByRole("link", { name: action }).click();
    await expect(page.locator("main summary").first()).toBeVisible();
  });
}
