import { swipe as dragImage } from "./swipe.mjs";
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test("Ланч доступен только в будни с 12 до 16 по Минску", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-14T11:58:00+03:00") });
  await page.clock.pauseAt(new Date("2026-12-14T11:59:30+03:00"));
  await page.goto("menu/");
  const picker = page.locator(".carte-select select");
  const lunch = picker.locator('option[value="Бизнес-ланч"]');
  await expect(lunch).toHaveCount(0);
  await expect(page.locator(".dish-list li")).toHaveCount(76);
  await expect(page.locator(".dish-inquiry")).toHaveText("Спросите у официанта");
  await expect(page.locator(".dish-portion", { hasText: "за 100 г" })).toHaveCount(3);
  await page.clock.fastForward(30000);
  await expect(lunch).toHaveCount(1);
  await picker.selectOption("Бизнес-ланч");
  await expect(page.locator(".dish-list li")).toHaveCount(13);
  await page.locator(".dish-preview").first().click();
  await page.clock.fastForward("04:00:00");
  await expect(lunch).toHaveCount(0);
  await expect(picker).toHaveValue("");
  await expect(page.getByRole("dialog")).toContainText("Орзо");
  await page.keyboard.press("Escape");
  await expect(page.locator(".dish-list li")).toHaveCount(76);
  await page.clock.setSystemTime(new Date("2026-12-19T13:00:00+03:00"));
  await page.reload();
  await page.clock.fastForward(60000);
  await expect(lunch).toHaveCount(0);
});

test("Блюда без снимка идут отдельным списком, все разделы доступны без прокрутки вбок", async ({ page }) => {
  await page.goto("menu/");
  const first = page.locator(".menu-fold").first();
  await expect(first.locator(".dish-grid + .dish-rows")).toBeVisible();
  await expect(first.locator(".dish-rows img")).toHaveCount(0);
  const rows = first.locator(".dish-rows li");
  await rows.first().scrollIntoViewIfNeeded();
  const row = await rows.first().boundingBox();
  expect(row.width).toBeGreaterThan(340);
  const picker = page.getByRole("combobox", { name: "Категории меню" });
  await expect(picker).toBeInViewport();
  await expect(page.locator(".menu-filters")).toBeHidden();
  await picker.selectOption({ label: "Десерты" });
  await expect(page.locator(".menu-group h3")).toBeInViewport();
  await expect(page.locator(".dish-grid li").first()).toContainText("Крем-брюле");
  const cards = page.locator(".dish-grid li");
  const photo = await cards.last().locator(".dish-preview").boundingBox();
  const name = await cards.last().locator(".dish-name").boundingBox();
  expect(photo.width).toBeCloseTo((await cards.first().locator(".dish-preview").boundingBox()).width, 0);
  expect(name.x).toBeGreaterThan(photo.x + photo.width);
  expect(name.y).toBeLessThan(photo.y + photo.height);
  await picker.selectOption({ label: "К столу" });
  await expect(page.locator(".dish-grid")).toHaveCount(0);
  await expect(page.locator(".dish-rows")).toContainText("Хлебная корзина");
});

test("Фото блюда листается и закрывается жестом без потери позиции", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("menu/");
  const trigger = page.locator(".dish-preview").nth(2);
  await trigger.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const before = await page.evaluate(() => scrollY);
  await trigger.tap();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  await sheet.evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)));
  const box = await sheet.boundingBox();
  expect(box.height / 844).toBeGreaterThanOrEqual(.6);
  expect(box.height / 844).toBeLessThanOrEqual(.8);
  expect(box.y + box.height).toBeCloseTo(844, 0);
  async function swipe(dx, dy) {
    const { x, y, width, height } = await sheet.locator(".viewer-image").boundingBox();
    await dragImage(page, x + width / 2, y + height / 2, dx, dy);
  }
  await expect(sheet).toContainText("Брускетта");
  await expect(sheet.locator(".dish-facts")).toContainText("385 г");
  await swipe(-130, 4);
  await expect(sheet).toContainText("Авокадо");
  await expect(sheet.locator(".dish-facts")).toContainText("225 г");
  await swipe(3, 125);
  await expect(sheet).toHaveCount(0);
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await trigger.tap();
  await expect(sheet).toBeVisible();
  await sheet.evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)));
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(sheet).toBeVisible();
  await sheet.evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)));
  await page.touchscreen.tap(170, 85);
  await expect(sheet).toHaveCount(0);
});
