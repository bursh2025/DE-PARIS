import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const menu = JSON.parse(readFileSync("data/menu.json", "utf8"));
const paths = ["./", "menu/", "brunch/", "rendez-vous/", "visit/"];
const booking = "https://632245.restoplace.ws/";
for (const route of paths) {
  test("Статическая страница " + route, async ({ page, baseURL }) => {
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("response", (response) => {
      if (response.url().startsWith(baseURL) && response.status() >= 400)
        errors.push(response.status() + " " + response.url());
    });
    const response = await page.goto(route);
    expect(response.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator("head meta[name=robots]")).toHaveAttribute(
      "content",
      /noindex/,
    );
    await expect(page.locator(".mast-book")).toHaveAttribute("href", booking);
    await expect(page.getByRole("contentinfo").getByRole("link", { name: "Забронировать онлайн" }))
      .toHaveAttribute("href", booking);
    const broken = await page
      .locator("main img")
      .evaluateAll(async (images) => {
        for (const img of images) {
          img.loading = "eager";
          await img.decode().catch(() => {});
        }
        return images.filter((i) => !i.naturalWidth).map((i) => i.src);
      });
    expect(broken).toEqual([]);
    expect(errors).toEqual([]);
  });
}
test("Поиск, смена категории и пустое состояние", async ({ page }) => {
  await page.goto("menu/");
  await expect(page.locator(".dish-list li")).toHaveCount(
    menu.filter((x) => x.category !== "Бранчи").length,
  );
  await page.getByRole("button", { name: "Десерты", exact: true }).click();
  await expect(page.getByText("Крем-брюле", { exact: true })).toBeVisible();
  await page.getByRole("searchbox").fill("Несуществующее блюдо");
  await expect(page.getByText("Блюдо не найдено")).toBeVisible();
  await page.getByRole("button", { name: "Показать всё меню" }).click();
  await page.getByRole("searchbox").fill("улитки");
  await expect(page.locator(".dish-list li")).toHaveCount(1);
  await expect(page.locator(".dish-list li")).toContainText("6 шт.");
});
test("Обложка, просмотр, клавиатура и возврат фокуса", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: /02 Кухня/ }).click();
  await expect(page.locator(".hero-media [aria-hidden=false] img")).toHaveAttribute(
    "src",
    /escargots.webp$/,
  );
  const open = page.getByRole("button", { name: "Смотреть фото" });
  await open.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".viewer-bottom")).toContainText(
    "Бургундские улитки",
  );
  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator(".viewer-bottom")).toContainText("Осьминог");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
});
test("Карусель мышью и кнопками", async ({ page }) => {
  await page.goto("./");
  const rail = page.getByRole("region", { name: "Блюда и напитки ресторана" });
  await rail.scrollIntoViewIfNeeded();
  await page
    .locator(".cuisine .rail-controls")
    .getByRole("button", { name: "Далее" })
    .click();
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(50);
  await page
    .locator(".cuisine .rail-controls")
    .getByRole("button", { name: "Назад" })
    .click();
  await expect.poll(() => rail.evaluate((el) => el.scrollLeft)).toBeLessThan(3);
  const box = await rail.boundingBox();
  const x = box.x + box.width * 0.6,
    y = box.y + 55;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 220, y, { steps: 8 });
  await page.mouse.up();
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(20);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await rail.getByRole("button").nth(1).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});
test("Мобильная навигация, маршруты и отсутствие горизонтального переполнения", async ({
  page,
  baseURL,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.getByRole("button", { name: "Открыть навигацию" }).click();
  await page
    .getByRole("navigation", { name: "Мобильная навигация" })
    .getByRole("link", { name: "Как добраться" })
    .click();
  await expect(page).toHaveURL(new URL("visit/", baseURL).href);
  const reservation = page.locator("#visit .visit-book");
  await expect(reservation.getByRole("link", { name: "Забронировать онлайн" }))
    .toHaveAttribute("href", booking);
  await expect(reservation.getByRole("link", { name: "+375 29 129-11-11" }))
    .toHaveAttribute("href", /^tel:/);
  await expect(
    page.getByRole("link", { name: "Маршрут в Google" }),
  ).toHaveAttribute("href", /destination_place_id/);
  await expect(
    page.getByRole("link", { name: "Маршрут в Яндексе" }),
  ).toHaveAttribute("href", /rtext=/);
  for (const route of paths) {
    await page.goto(route);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
  }
});
test("Меню доступно при отключённом JavaScript", async ({
  browser,
  baseURL,
}) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await ctx.newPage();
  await page.goto("menu/");
  await expect(page.locator(".dish-list li")).toHaveCount(
    menu.filter((x) => x.category !== "Бранчи").length,
  );
  const soups = page
    .locator("details")
    .filter({ has: page.locator("summary", { hasText: "Супы" }) });
  await soups.locator("summary").click();
  await expect(soups.locator("li").first()).toBeVisible();
  await expect(page.locator(".mast-book")).toHaveAttribute("href", booking);
  await ctx.close();
});
test("Бранчи, цены и телефон для пожеланий", async ({ page }) => {
  await page.goto("brunch/");
  await expect(
    page.getByText("Крок-мадам", { exact: true }).locator("..").locator(".."),
  ).toContainText("36");
  await expect(page.locator(".dish-list li")).toHaveCount(
    menu.filter((x) => x.category === "Бранчи").length,
  );
  await page.goto("rendez-vous/");
  await expect(
    page.getByRole("link", { name: "Обсудить детали" }),
  ).toHaveAttribute("href", "tel:+375291291111");
});
test("Фотогалерея внутренней страницы, увеличение и смена кадра", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("brunch/");
  await page.getByRole("button", { name: "Следующий кадр" }).click();
  await expect(page.locator(".stage-bar")).toContainText("Вечерний зал");
  await page.locator(".stage-photo").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Увеличить" }).click();
  await expect(dialog.locator(".viewer-image")).toHaveClass(/is-zoomed/);
  expect(
    await dialog
      .locator(".viewer-image")
      .evaluate((el) => el.scrollWidth > el.clientWidth),
  ).toBe(true);
  await dialog.getByRole("button", { name: "Далее" }).click();
  await expect(dialog.locator(".viewer-bottom")).toContainText(
    "У барной стойки",
  );
  await expect(dialog.locator(".viewer-image")).not.toHaveClass(/is-zoomed/);
  await dialog.getByRole("button", { name: /Закрыть/ }).click();
  await expect(page.locator(".stage-photo")).toBeFocused();
});
test("Листание пальцем в полноэкранной галерее", async ({
  browser,
  baseURL,
}) => {
  const ctx = await browser.newContext({
    baseURL,
    locale: "ru-RU",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await ctx.newPage();
  await page.goto("./");
  await page.getByRole("button", { name: "Смотреть фото" }).tap();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator(".viewer-bottom")).toContainText(
    "Вечерний зал",
  );
  const session = await ctx.newCDPSession(page);
  const point = (x) => [{ x, y: 400 }];
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: point(300),
  });
  await session.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: point(230),
  });
  await session.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: point(100),
  });
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(dialog.locator(".viewer-bottom")).toContainText(
    "У барной стойки",
  );
  await ctx.close();
});
