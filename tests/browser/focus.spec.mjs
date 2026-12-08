import { expect, test } from "@playwright/test";

test("Фокус фотогалереи возвращается с учётом мыши и Tab", async ({ page }) => {
  await page.goto("brunch/");
  const photo = page.locator(".stage-photo");
  const dialog = page.getByRole("dialog");
  const focusedControl = dialog.locator(":focus");

  await photo.click();
  await expect(focusedControl).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Escape");
  await expect(photo).toBeFocused();
  await expect(photo).toHaveCSS("outline-style", "none");

  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Shift+Tab");
  await expect(photo).toBeFocused();
  await expect(photo).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(focusedControl).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Escape");
  await expect(photo).toBeFocused();
  await expect(photo).toHaveCSS("outline-style", "solid");
});

test("Клик мыши и следующий Tab в форме меню", async ({ page }) => {
  await page.goto("menu/");
  const search = page.getByRole("searchbox");
  await search.click();
  await expect(search).toBeFocused();
  await expect(search).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveCSS("outline-style", "solid");
});

test.describe("Сенсорный экран", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("Касание и закрытие фотогалереи сохраняют место без рамки", async ({ page }) => {
    await page.goto("brunch/");
    const photo = page.locator(".stage-photo");
    const dialog = page.getByRole("dialog");
    await photo.tap();
    await expect(dialog.locator(":focus")).toHaveCSS("outline-style", "none");
    await dialog.getByRole("button", { name: /Закрыть/ }).tap();
    await expect(photo).toBeFocused();
    await expect(photo).toHaveCSS("outline-style", "none");
  });
});
