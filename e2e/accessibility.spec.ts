import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const PAGES = [
  ["/", "light"],
  ["/?platform=gun-io", "light"],
  ["/pt/?platform=flexjobs", "dark"],
  ["/", "dark"],
  ["/pt/?region=europe&open=varies", "light"],
  ["/es/?q=zzzz", "dark"],
  ["/categories/", "light"],
  ["/categories/latin-america/", "dark"],
] as const;

async function expectNoViolations(page: Page): Promise<void> {
  // A scan reads every element, so it takes far longer than a journey.
  test.slow();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  expect(results.violations).toEqual([]);
}

for (const [path, colorScheme] of PAGES) {
  test(`${path} has no detectable violations in ${colorScheme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(path);
    await expect(page.getByRole("main")).toBeVisible();
    // The filters are disabled until the page is interactive.
    await expect(page.locator("fieldset:disabled")).toHaveCount(0);
    await expectNoViolations(page);
  });
}

test("has no detectable violations before the scripts load", async ({
  page,
}) => {
  await page.route("**/assets/*.js", (route) =>
    route.fulfill({ contentType: "text/javascript", body: "" }),
  );
  await page.goto("/");
  await expect(page.locator("fieldset[disabled]")).toBeVisible();
  await expectNoViolations(page);
});

test("reflows at 320 pixels without horizontal scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
