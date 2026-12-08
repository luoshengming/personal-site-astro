import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("renders the home page", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("has no automatically detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test("opens the search page", async ({ page }) => {
  await page.goto("/search/");

  await expect(page.getByRole("heading", { name: "搜索" })).toBeVisible();
  await expect(page.locator("pagefind-input")).toBeVisible();
});

test("note page has no automatically detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/notes/2026-11-27-why-another-site/");

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});
