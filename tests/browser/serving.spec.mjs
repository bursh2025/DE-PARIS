import { expect, test } from "@playwright/test";

test("Сначала въезжает тарелка, затем опускается блюдо, при прокрутке появляется подпись", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  // Capture the entrance before any animations can finish, including on slow CI.
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      const scene = document.querySelector('.dish-in-hand[data-phase="entering"]');
      if (!scene) return;
      scene.getAnimations({ subtree: true }).forEach(animation => animation.pause());
      observer.disconnect();
    });
    observer.observe(document, { subtree: true, attributeFilter: ["data-phase"] });
  });
  await page.goto("./");
  const scene = page.locator(".dish-in-hand");
  const food = scene.locator(".layer-dish");
  await expect(scene).toHaveAttribute("data-phase", "entering");
  const seek = ms => scene.evaluate((root, t) => {
    root.getAnimations({ subtree: true }).forEach(a => { a.currentTime = t; });
  }, ms);
  await seek(1500);
  await expect(scene.locator(".layer-plate-hand img")).toBeInViewport();
  await expect(food).toHaveCSS("opacity", "0");
  await seek(2140);
  await expect(food).toHaveCSS("opacity", "1");
  const falling = await food.boundingBox();
  await scene.evaluate(root => root.getAnimations({ subtree: true }).forEach(a => a.finish()));
  await expect(scene).toHaveAttribute("data-phase", "served");
  const landed = await food.boundingBox();
  expect(landed.y + landed.height).toBeGreaterThan(falling.y + falling.height);
  await expect(scene.locator(".serving-note")).toBeHidden();
  await page.evaluate(() => window.scrollTo({ top: 80, behavior: "instant" }));
  await expect(scene.locator(".serving-note")).toBeVisible();
  await expect(scene.locator(".serving-steam")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("При ограничении движения подача сразу собрана", async ({ page }) => {
  await page.goto("./en/");
  const scene = page.locator(".dish-in-hand");
  await expect(scene).toHaveAttribute("data-phase", "served");
  await expect(scene.locator("img")).toHaveCount(2);
  await expect(scene.locator(".layer-dish")).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo({ top: 100, behavior: "instant" }));
  await expect(scene).toHaveAttribute("data-scrolled", "true");
  expect(await scene.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("Если слой не загрузился, видна исходная фотография", async ({ page }) => {
  await page.route("**/images/hero/dish*.webp", route => route.abort());
  await page.goto("./");
  await expect(page.locator(".serving-fallback")).toBeVisible();
  await expect(page.locator(".serving-fallback")).toHaveJSProperty("complete", true);
});
