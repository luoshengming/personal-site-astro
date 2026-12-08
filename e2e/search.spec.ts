import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("keeps typed terms out of search asset referrers", async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  await page.goto("/search/");
  const worker = page.waitForRequest("**/pagefind/pagefind-worker.js");
  await page.getByRole("searchbox").fill("复利");
  const referrer = await (await worker).headerValue("referer");
  expect(referrer).toBe(new URL("/", page.url()).href);
  await context.close();
});

test("indexes article text without matching the neighboring article navigation", async ({
  page,
}) => {
  await page.goto("/search/?q=Astro");
  const hits = page.getByRole("list", { name: "匹配内容" });
  await expect(
    hits.getByRole("link", { name: "为什么给个人站再搭一套 Astro" }),
  ).toBeVisible();
  await expect(
    hits.getByRole("link", { name: "最近读到的三件事" }),
  ).toHaveCount(0);
  await expect(hits.getByText("笔记 · 2026.11.27").first()).toBeVisible();
});

test("finds Chinese text, opens the matching section and restores the query on return", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const field = page.getByRole("searchbox");
  await expect(field).toBeFocused();
  await field.fill("复利");
  const results = page.getByRole("list", { name: "匹配内容" });
  await expect(
    results.getByRole("link", { name: "最近读到的三件事" }),
  ).toBeVisible();
  await expect(results.locator("mark").first()).toBeVisible();
  await results.getByRole("link", { name: /跳到「复利需要时间」/ }).click();
  await expect(
    page.getByRole("heading", { name: "复利需要时间" }),
  ).toBeInViewport();
  await page.goBack();
  await expect(field).toHaveValue("复利");
  await expect(
    results.getByRole("link", { name: "最近读到的三件事" }),
  ).toBeVisible();
});

test("filters notes, projects and series with shareable URLs", async ({
  page,
}) => {
  await page.goto("/search/?q=Astro&scope=project");
  const results = page.getByRole("list", { name: "匹配内容" });
  await expect(page.getByRole("radio", { name: "项目" })).toBeChecked();
  await expect(
    results.getByRole("link", { name: "数字花园", exact: true }),
  ).toBeVisible();
  await expect(results.locator('a[href*="/notes/"]')).toHaveCount(0);
  await page.getByRole("radio", { name: "专栏" }).check();
  await expect(
    results.getByRole("link", { name: "建站手记", exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/scope=series/);
  await page.reload();
  await expect(
    results.getByRole("link", { name: "建站手记", exact: true }),
  ).toBeVisible();
  await page.getByRole("radio", { name: "笔记" }).check();
  await expect(
    results.getByRole("link", { name: /为什么给个人站/ }),
  ).toBeVisible();
  await expect(results.locator('a[href*="/projects/"]')).toHaveCount(0);
});

test("lets an empty result recover without losing the keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ colorScheme: "dark" });
  // Pagefind matches prefixes/fuzzy terms, so use a word that shares no prefix with the indexed content.
  await page.goto("/search/?q=qzxqzxqzx");
  await expect(page.getByRole("status")).toContainText("没有找到匹配内容");
  await expect(page.getByRole("link", { name: "全部笔记" })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "清除搜索" }).click();
  await expect(page.getByRole("searchbox")).toBeFocused();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(page).toHaveURL("/search/");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.offsetWidth,
    ),
  ).toBe(0);
});

test("remembers confirmed terms in the current tab and lets the reader clear them", async ({
  page,
}) => {
  await page.goto("/search/");
  const field = page.getByRole("searchbox");
  await field.fill("阅读");
  await field.press("Enter");
  await page.getByRole("button", { name: "清除搜索", exact: true }).click();
  await page.reload();
  const recent = page.getByRole("region", { name: "最近搜索" });
  await recent.getByRole("button", { name: "阅读", exact: true }).click();
  await expect(field).toHaveValue("阅读");
  await field.press("Escape");
  await recent.getByRole("button", { name: "清除最近搜索" }).click();
  await expect(field).toBeFocused();
  await page.reload();
  await expect(recent).toBeHidden();
});

test("can retry after the search module fails to load", async ({
  page,
  context,
}) => {
  await context.route("**/pagefind/pagefind.js", (route) => route.abort());
  await page.goto("/search/?q=复利");
  await expect(page.getByRole("status")).toContainText("暂时无法读取");
  await expect(
    page
      .getByRole("region", { name: "浏览主题" })
      .getByRole("link", { name: /^阅读/ }),
  ).toBeVisible();
  await context.unroute("**/pagefind/pagefind.js");
  await page.getByRole("button", { name: "重新搜索" }).click();
  await expect(
    page
      .getByRole("list", { name: "匹配内容" })
      .getByRole("link", { name: "最近读到的三件事" }),
  ).toBeVisible();
});

test("searches previously unqueried text offline from a bookmarked results URL", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect
    .poll(
      () => page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
      { timeout: 15000 },
    )
    .toBe(true);
  await context.setOffline(true);
  await page.goto("/search/?q=复利&scope=note");
  const results = page.getByRole("list", { name: "匹配内容" });
  await expect(
    results.getByRole("link", { name: "最近读到的三件事" }),
  ).toBeVisible();
  await page.getByRole("searchbox").fill("Astro");
  await expect(
    results.getByRole("link", { name: /为什么给个人站/ }),
  ).toBeVisible();
});

test("still offers real content and recovery links without scripts", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/404.html");
  await page.getByRole("link", { name: "搜索数字花园" }).click();
  await expect(page.getByRole("searchbox")).toHaveCount(0);
  await page.getByRole("link", { name: "全部笔记" }).click();
  await expect(page.getByRole("heading", { name: "笔记档案" })).toBeVisible();
  await context.close();
});
