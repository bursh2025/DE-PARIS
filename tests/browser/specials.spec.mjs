import {test, expect} from "@playwright/test";

for (const width of [390, 1440]) {
  test("Две подачи в одном окне, ширина " + width, async ({ page }) => {
    await page.setViewportSize({width, height: 844});
    await page.goto("./#specials");
    const section = page.locator("#specials");
    const octopusCard = section.getByRole("button", {name: /Как готовят блюдо «Осьминог/});
    await expect(octopusCard.locator("img")).toHaveJSProperty("naturalWidth", 1100);
    const trigger = section.getByRole("button", {name: "Как готовят блюда", exact: true});
    await trigger.click();
    const details = page.getByRole("dialog");
    await expect(details.getByRole("heading", {name:"Бургундские улитки"})).toBeVisible();
    await expect(details.locator(".special-price")).toContainText("6 шт. · 26");
    await details.getByRole("button", {name:"Осьминог", exact:true}).click();
    await expect(details.locator("h3")).toHaveText("Осьминог с муссом Грана Падано и пюре из батата");
    await expect(details.locator(".special-price")).toContainText("Блюдо недели");
    await expect(details.getByRole("link", {name:"Оригинальная публикация ресторана"})).toHaveAttribute("href", /\/840$/);
    await expect(details.locator("img")).toHaveAttribute("src", /octopus-batata\.webp$/);
    await expect(details.locator("img")).toHaveJSProperty("naturalWidth", 1100);
    await expect(details.getByRole("link", {name:"Уточнить наличие и цену"})).toHaveAttribute("href", /^tel:/);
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
