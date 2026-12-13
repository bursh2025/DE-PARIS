import {test, expect} from "@playwright/test";

for (const width of [375, 390, 1440]) {
  test("Три подачи в одном окне, ширина " + width, async ({ page }) => {
    await page.setViewportSize({width, height: width === 375 ? 667 : 844});
    await page.goto("./#specials");
    const section = page.locator("#specials");
    const octopusCard = section.getByRole("button", {name: /Осьминог с бататом/});
    await expect(octopusCard.locator("img")).toHaveAttribute("src", /octopus\.webp$/);
    const trigger = section.getByRole("button", {name: "Как готовят блюда", exact: true});
    await trigger.click();
    const details = page.getByRole("dialog");
    await expect(details.getByRole("heading", {name:"Бургундские улитки"})).toBeVisible();
    await expect(details.locator(".special-price")).toContainText("6 шт. · 26");
    await details.getByRole("button", {name:"Осьминог", exact:true}).click();
    await expect(details.locator("h3")).toHaveText("Осьминог с муссом Грана Падано и пюре из батата");
    await expect(details.locator(".special-price")).toContainText("240 г · 71");
    await expect(details.getByRole("link", {name:"Оригинальная публикация ресторана"})).toHaveCount(0);
    await expect(details.locator("img")).toHaveAttribute("src", /octopus-batata\.webp$/);
    await expect(details.locator("img")).toHaveJSProperty("naturalWidth", 1100);
    if (width < 650) {
      const photo = await details.locator("img").boundingBox();
      expect(photo.height).toBeGreaterThan(240);
      expect(photo.width).toBeGreaterThan(width * .9);
      await expect(details.locator(".recipe-info p")).toBeInViewport({ratio: 1});
    }
    await details.getByRole("button", {name:"Устрицы", exact:true}).click();
    await expect(details.locator(".oyster-price")).toHaveText([/Хасанская №2.*23/, /Фин де Клер №2.*25/]);
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await octopusCard.click();
    await expect(details.locator("h3")).toContainText("Осьминог");
    await details.getByRole("button", {name:"Закрыть окно"}).click();
    await expect(details).toHaveCount(0);
    const box = await section.boundingBox();
    expect(box.width).toBeLessThanOrEqual(width);
  });
}
