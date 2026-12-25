import { expect, test } from "./fixtures";

test.use({ viewport: { width: 390, height: 844 } });

test("filters from the button and the region select", async ({ page }) => {
  await page.goto("/");
  const option = page.getByRole("checkbox", { name: /^Worldwide/ });
  await expect(option).toBeHidden();
  await page.getByRole("button", { name: "Filters" }).click();
  await option.check();
  await expect(page.getByRole("button", { name: "Filters (1)" })).toBeVisible();
  await page.getByLabel("Where do you live?").selectOption("Africa");
  await expect(page).toHaveURL(/\?region=africa&open=worldwide$/);
});

test("opens the details inside the row", async ({ page }) => {
  await page.goto("/");
  const row = page.locator("summary#himalayas");
  await row.click();
  const button = page.getByRole("link", { name: /^Visit Himalayas/ });
  const [rowBox, buttonBox] = await Promise.all([
    row.boundingBox(),
    button.boundingBox(),
  ]);
  expect(buttonBox?.y).toBeGreaterThan(rowBox?.y ?? Infinity);
});

test("reaches the other pages from the menu", async ({ page }) => {
  await page.goto("/");
  await page.locator("header summary").click();
  await page.getByRole("link", { name: "Español" }).click();
  await expect(page).toHaveURL(/\/es\/$/);
  await expect(page.getByRole("link", { name: "Español" })).toBeHidden();
});
