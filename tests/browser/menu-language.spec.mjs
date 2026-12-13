import { test, expect } from "@playwright/test";
import { getMenu } from "../../lib/menu-language.js";

test("English menu, search, categories, portions and photo captions", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-14T13:00:00+03:00"));
  await page.goto("en/menu/");
  await expect(page.locator(".dish-list li")).toHaveCount(getMenu("en").filter(d => d.category !== "Brunch").length);
  await expect(page.locator(".menu-edition")).toContainText("Prices in Belarusian rubles (BYN)");
  const search = page.getByRole("searchbox", { name: "Search the menu" });
  await search.fill("creme brulee");
  await expect(page.locator(".dish-list li")).toHaveCount(1);
  await expect(page.locator(".dish-list li")).toContainText("Crème brûlée");
  await search.fill("улитки");
  await expect(page.locator(".dish-list")).toContainText("Burgundy escargots");
  await expect(page.locator(".dish-list")).toContainText("6 pieces");
  await search.fill("nothing matches this");
  await page.getByRole("button", { name: "Show the full menu" }).click();
  await page.getByRole("button", { name: "Starters", exact: true }).click();
  const photo = page.getByRole("button", { name: /View photo of Foie gras/ });
  await photo.click();
  await expect(page.getByRole("dialog").locator(".viewer-bottom")).toContainText("Foie gras pâté");
  await page.keyboard.press("Escape");
  await expect(photo).toBeFocused();
  await page.goto("en/brunch/");
  await expect(page.locator(".dish-list li")).toHaveCount(getMenu("en").filter(d => d.category === "Brunch").length);
  await expect(page.locator(".dish-list li").filter({ hasText: "Eggs Benedict" })).toHaveCount(2);
  await expect(page.locator(".dish-list li").filter({ hasText: "Eggs Benedict with bacon" })).toContainText("44");
});

test("English menu ribbon links open the corresponding dish", async ({ page }) => {
  await page.goto("en/");
  const link = page.locator(".dish-ribbon a").first();
  await expect(link).toHaveText("Burgundy escargots");
  await expect(link).toHaveAttribute("href", /\/en\/menu\/\?dish=Burgundy%20escargots#carte$/);
  await page.goto(await link.getAttribute("href"));
  await expect(page.getByRole("searchbox")).toHaveValue("Burgundy escargots");
  await expect(page.locator(".dish-list li")).toHaveCount(1);
});
