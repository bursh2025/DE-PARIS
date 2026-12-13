import { test, expect } from "@playwright/test";

test("Фотосетки команды и гостей идут подряд и открываются без видео", async ({page}) => {
  await page.goto("./");
  await expect(page.locator("#team + #guests")).toHaveCount(1);
  for (const id of ["team","guests"]) {
    const grid=page.locator("#"+id);
    await expect(grid.locator(".people-grid button")).toHaveCount(12);
    await expect(grid.locator("a,iframe,p")).toHaveCount(0);
    await grid.locator(".people-grid button").first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
  }
});

test("Фотография блюда из Яндекс Карт доступна из бизнес-ланча", async ({page}) => {
  await page.clock.setFixedTime(new Date("2026-12-14T13:00:00+03:00"));
  await page.goto("menu/");
  await page.getByRole("button",{name:"Бизнес-ланч",exact:true}).click();
  await page.locator(".dish-preview").first().click();
  await expect(page.getByRole("dialog").locator(".loop-frame[aria-hidden=false] img")).toHaveAttribute("src",/images\/menu\//);
});

test("Расписание, фотокарта кухни и новая денежная единица", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator(".facts")).toContainText("Ежедневно до полуночи");
  await expect(page.locator(".daily-hours")).toContainText("Сб–Вс 10:00–00:00");
  await expect(page.locator(".cuisine .photo-card")).toHaveCount(10);
  await expect(page.locator(".moment img").last()).toHaveAttribute(
    "src",
    /occasion.webp$/,
  );
  for (const route of ["menu/", "brunch/"]) {
    await page.goto(route);
    const prices = page.locator(".dish-price:not(.ask)");
    await expect(prices.locator("svg")).toHaveCount(await prices.count());
    await expect(page.locator(".menu-edition")).toContainText(
      "Цены в белорусских рублях",
    );
  }
});
