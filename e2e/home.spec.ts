import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("can reopen a visited article with its cover offline", async ({
  context,
  page,
}) => {
  await page.goto("/");
  await expect
    .poll(
      () => page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
      { timeout: 10000 },
    )
    .toBe(true);
  await page.getByRole("link", { name: /^阅读全文/ }).click();
  const cover = page.locator(".reader-art img");
  await expect
    .poll(() =>
      cover.evaluate(async (image: HTMLImageElement) =>
        Boolean(await caches.match(image.currentSrc)),
      ),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect
    .poll(() => cover.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
});

test("uses the selected note's cover on its page and sharing card", async ({
  page,
}) => {
  await page.goto("/");
  const cover = page.locator(".feature-art img");
  const description = await cover.evaluate(
    (image: HTMLImageElement) => image.alt,
  );
  expect(description).toBeTruthy();
  await page.getByRole("link", { name: /^阅读全文/ }).click();
  const illustration = page.locator(".reader-art img");
  await expect(illustration).toHaveAttribute("alt", description);
  await expect
    .poll(() =>
      illustration.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    "content",
    description,
  );
  const sharingUrl = await page
    .locator('meta[property="og:image"]')
    .evaluate((meta: HTMLMetaElement) => meta.content);
  expect(sharingUrl).toBeTruthy();
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    "content",
    sharingUrl,
  );
  const preview = await page.evaluate(async (url) => {
    const resource = new URL(url);
    const image = new Image();
    image.src = resource.pathname + resource.search;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  }, sharingUrl);
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
    "content",
    String(preview.width),
  );
  await expect(
    page.locator('meta[property="og:image:height"]'),
  ).toHaveAttribute("content", String(preview.height));
});

test("opens a project from the home page with a distinct document title", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const homeTitle = await page.title();
  await page.locator('a[href="/projects/astro-garden/"]').click();
  await expect(
    page.getByRole("heading", { level: 1, name: "数字花园" }),
  ).toBeVisible();
  await expect(page).not.toHaveTitle(homeTitle);
});

for (const route of [
  "/",
  "/projects/",
  "/notes/2026-11-27-why-another-site/",
]) {
  test(`${route} has no automatically detectable accessibility violations`, async ({
    page,
  }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("opens the search page", async ({ page }) => {
  await page.goto("/search/");

  await expect(page.getByRole("heading", { name: "搜索" })).toBeVisible();
  await expect(
    page.getByRole("searchbox", { name: "搜索标题、正文或标签" }),
  ).toBeVisible();
});

test("switches and inspects botanical plates using the keyboard", async ({
  page,
}) => {
  await page.goto("/");
  const fern = page.getByRole("radio", { name: "图版 1 · 蕨" });
  await fern.focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("radio", { name: "图版 2 · 银杏" }),
  ).toBeChecked();
  const open = page.getByRole("button", { name: "放大银杏图版" });
  await open.click();
  const viewer = page.getByRole("dialog", { name: /Ginkgo biloba/ });
  await expect(viewer.getByRole("img")).toBeVisible();
  const zoom = viewer.getByRole("button", { name: "查看原寸" });
  await zoom.click();
  await expect(zoom).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(open).toBeFocused();
});

test.describe("mobile reading without JavaScript", () => {
  test.use({
    javaScriptEnabled: false,
    hasTouch: true,
    colorScheme: "dark",
    viewport: { width: 390, height: 844 },
  });

  test("opens the menu, reads a note and follows its contents", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#fcfbf9",
    );
    await page.getByText("打开菜单", { exact: true }).locator("..").click();
    await page
      .getByRole("navigation", { name: "移动端导航" })
      .getByRole("link", { name: "笔记" })
      .click();
    await page.locator('main a[href*="why-another-site"]').click();
    await page
      .getByText("本文目录", { exact: true })
      .filter({ visible: true })
      .click();
    await page
      .getByRole("navigation", { name: "目录" })
      .getByRole("link", { name: "两种构建方式" })
      .click();
    await expect(page.locator("[data-reader-tools]")).toBeHidden();
    const targets = page.locator(
      "article .mobile-toc summary, article .mobile-toc nav a, footer a",
    );
    for (const target of await targets.all()) {
      const box = await target.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect(box?.width).toBeGreaterThanOrEqual(44);
    }
    await expect(page).toHaveURL(/#/);
    await expect(
      page.getByRole("heading", { name: "两种构建方式" }),
    ).toBeInViewport();
  });
});

test("keeps the narrow mobile header and menu inside the viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const root = document.documentElement;
        return root.scrollWidth - root.offsetWidth;
      }),
    )
    .toBe(0);
  await page.getByText("打开菜单", { exact: true }).locator("..").click();
  const menu = page.getByRole("navigation", { name: "移动端导航" });
  await expect(menu).toBeInViewport({ ratio: 1 });
});

test("uses the system appearance when preference storage is unavailable", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Storage unavailable", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const tint = page.locator('meta[name="theme-color"]');
  await expect(tint).toHaveAttribute("content", "#0a0d09");
  await page.getByRole("button", { name: "切换到浅色模式" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(tint).toHaveAttribute("content", "#fcfbf9");
});

test("keeps botanical engravings visible with forced system colors", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: "active", colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("figure:visible img")).toHaveCSS(
    "mix-blend-mode",
    "normal",
  );
  await page.getByRole("button", { name: "放大蕨图版" }).click();
  await expect(page.getByRole("dialog").getByRole("img")).toHaveCSS(
    "filter",
    "none",
  );
});
