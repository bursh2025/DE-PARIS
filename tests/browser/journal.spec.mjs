import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const articles = JSON.parse(readFileSync("data/journal.json", "utf8"));

test("Журнал и статьи видны без JavaScript на GitHub Pages", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, locale: "ru-RU", javaScriptEnabled: false });
  await page.goto("./");
  await expect(page.locator(".jr-home .jr-card")).toHaveCount(articles.length);
  await page.locator(".jr-head a").click();
  await expect(page.locator("main h1")).toHaveText("Журнал");
  await expect(page.locator("main .jr-card")).toHaveCount(articles.length);
  for (const article of articles) {
    await page.goto("journal/" + article.slug + "/");
    await expect(page.locator("main h1")).toHaveText(article.title);
    await expect(page.locator(".jr-text h2").first()).toBeVisible();
    await expect(page.locator(".jr-actions a").first()).toHaveAttribute("href", new URL(article.cta.slice(1), baseURL).pathname);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", new RegExp("/journal/" + article.slug + "/$"));
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /max-image-preview:large/);
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(og.endsWith(article.image)).toBe(true);
    const schema = await page.locator('script[type="application/ld+json"]').evaluateAll(
      items => items.map(s => JSON.parse(s.textContent)).find(s => s["@type"] === "BlogPosting")
    );
    expect(schema.headline).toBe(article.title);
    expect(schema.image).toBe(og);
    expect(await page.locator("article > picture img").evaluate(img => img.naturalWidth)).toBeGreaterThanOrEqual(1200);
    for (const width of [320,390,768,1280,1440]) {
      await page.setViewportSize({width, height:800});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  await page.close();
});

test("Статический журнал не запрашивает серверный счётчик", async ({ page }) => {
  const backend = [];
  page.on("request", r => { if (r.url().includes("/backend/")) backend.push(r.url()); });
  await page.goto("journal/");
  await page.locator(".jr-card").last().click();
  await expect(page.locator(".jr-text")).toBeVisible();
  expect(backend).toEqual([]);
});
