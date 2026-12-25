import { expect, test } from "./fixtures";

test("filters, shares the view as a link, and clears it", async ({ page }) => {
  await page.goto("/");
  const rows = page.locator("main summary");
  const total = await rows.count();
  expect(total).toBeGreaterThan(20);

  await page.getByRole("radio", { name: "Asia" }).check();
  await page.getByRole("checkbox", { name: /^Worldwide/ }).check();
  await expect(page).toHaveURL(/\?region=asia&open=worldwide$/);
  await expect(rows).not.toHaveCount(total);
  const filtered = await rows.count();

  await page.reload();
  await expect(rows).toHaveCount(filtered);
  await expect(page.getByRole("radio", { name: "Asia" })).toBeChecked();

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(rows).toHaveCount(total);
  await expect(page).toHaveURL(/\/$/);
});

test("reads the evidence of a platform using the keyboard", async ({
  page,
}) => {
  // Tall enough for the details to fit. When they scroll, Firefox stops on the
  // panel first, so the keyboard can scroll it.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "Search platforms" });
  // The shortcut works once the page is interactive.
  await expect(search).toBeEnabled();
  await page.keyboard.press("Control+k");
  await expect(search).toBeFocused();
  await page.keyboard.type("gun.io");
  await expect(page.getByRole("status")).toHaveText(/^1 of/);

  await search.fill("");
  await page.locator("summary#himalayas").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\?platform=himalayas$/);
  await expect(
    page.getByRole("heading", { level: 2, name: "Himalayas" }),
  ).toBeVisible();
  // The details come right after the row, wherever the layout draws them.
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Close details" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: /^Visit Himalayas/ }),
  ).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(page.locator("summary#himalayas")).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
});

test("gives the details half of the window, and only while open", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto("/");
  const list = page.getByRole("region", { name: "Platforms" });
  const row = page.locator("summary#gun-io");
  await expect(page.getByRole("searchbox")).toBeEnabled();
  const width = async (): Promise<number> =>
    (await list.boundingBox())?.width ?? 0;
  const top = async (): Promise<number> => (await row.boundingBox())?.y ?? 0;
  const [widthBefore, topBefore] = [await width(), await top()];

  await row.click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Gun.io" }),
  ).toBeVisible();
  expect(widthBefore - (await width())).toBeCloseTo(800, 0);
  // Opening the details never moves the row that was clicked.
  expect(await top()).toBeCloseTo(topBefore, 0);

  await page.getByRole("button", { name: "Close details" }).click();
  await expect.poll(width).toBeCloseTo(widthBefore, 0);
});

test("keeps the details beside the list while it scrolls", async ({ page }) => {
  await page.goto("/?platform=working-nomads");
  await expect(page.locator("summary#working-nomads")).toBeInViewport();
  await expect(
    page.getByRole("link", { name: /^Visit Working Nomads/ }),
  ).toBeInViewport();
});

test("says when nothing matches", async ({ page }) => {
  await page.goto("/?q=zzzz");
  await expect(
    page.getByText("No platform matches these filters."),
  ).toBeVisible();
});

test("saves the theme picked by hand", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const scheme = (): Promise<string> =>
    page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  await page.getByRole("button", { name: /light and dark theme/ }).click();
  expect(await scheme()).toBe("dark");
  await page.reload();
  expect(await scheme()).toBe("dark");
});

test("goes from a category to the full list", async ({ page }) => {
  await page.goto("/categories/developers-only/");
  const included = await page.locator("main summary").count();
  await page.getByRole("link", { name: "See all platforms" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("main summary")).not.toHaveCount(included);
  expect(await page.locator("main summary").count()).toBeGreaterThan(included);
});

test("lists every platform and its details without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  expect(await page.locator("main summary").count()).toBeGreaterThan(20);
  await page.locator("summary#himalayas").click();
  await expect(
    page.getByRole("link", { name: /^Visit Himalayas/ }),
  ).toBeVisible();
  await context.close();
});

test("gives programs the same list as the page", async ({ page, request }) => {
  await page.goto("/");
  const total = await page.locator("main summary").count();
  const data = (await (await request.get("/platforms.json")).json()) as {
    platforms: unknown[];
  };
  expect(data.platforms).toHaveLength(total);
  const guide = await (await request.get("/llms.txt")).text();
  expect(guide).toContain("## Platforms");
});

test("keeps files for a year and never keeps a missing one", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const script = await page
    .locator('link[rel="modulepreload"]')
    .first()
    .getAttribute("href");
  const found = await request.get(script ?? "");
  expect(found.status()).toBe(200);
  expect(found.headers()["cache-control"]).toContain("immutable");

  const missing = await request.get("/assets/no-such-file.js");
  expect(missing.status()).toBe(404);
  expect(missing.headers()["cache-control"]).toBe("no-store");
  expect(missing.headers()["x-content-type-options"]).toBe("nosniff");
});

test("has each page in Markdown, in its language", async ({ request }) => {
  const page = await request.get("/pt/categorias/gratis/index.md");
  expect(page.status()).toBe(200);
  expect(page.headers()["content-type"]).toContain("text/markdown");
  expect(page.headers().vary).toMatch(/accept(,|$)/i);
  const text = await page.text();
  expect(text).toContain("# Plataformas de trabalho remoto grátis para devs");
  expect(text).toMatch(/- Fonte: \[[^\]]+\]\(https:/);

  const html = await request.get("/pt/categorias/gratis/");
  expect(html.headers()["content-type"]).toContain("text/html");
  expect(html.headers().vary).toMatch(/accept(,|$)/i);
});

test("points programs to files that exist", async ({ request }) => {
  for (const path of ["/", "/pt/", "/es/categorias/gratis/"]) {
    const page = await request.get(path);
    const { link = "" } = page.headers();
    expect(link).toContain(
      `<${path}index.md>; rel="alternate"; type="text/markdown"`,
    );
    for (const [, file = "", type = ""] of link.matchAll(
      /<([^>]+)>;[^,]*type="([^"]+)"/g,
    )) {
      const target = await request.get(file);
      expect(target.status(), file).toBe(200);
      expect(target.headers()["content-type"], file).toContain(type);
    }
  }
});
