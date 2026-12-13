import { expect, test } from "@playwright/test";

for (const variant of ["home-a", "home-b"]) {
  test(variant + " — обложка, языки, галерея и адаптивность", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./");
    await expect(page.locator(".dish-in-hand")).toHaveAttribute("data-phase", "served");
    const hero = async () => page.locator(".restaurant-cover").screenshot();
    const original = await hero();
    await page.goto("./" + variant + "/");
    await expect(page.locator(".dish-in-hand")).toHaveAttribute("data-phase", "served");
    expect((await hero()).equals(original)).toBe(true);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
    await page.locator(".mobile-toggle").click();
    await page.locator("#mobile-nav").getByText("Галерея").click();
    await expect(page).toHaveURL(new RegExp("/" + variant + "/#interior$"));
    const albums = page.locator(".ed-shelf > button");
    await expect(albums).toHaveCount(3);
    for (const album of await albums.all()) {
      await album.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await dialog.getByText("Далее").click();
      await expect(dialog.locator(".photo-dots i").nth(1)).toHaveAttribute("aria-current", "true");
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
    await page.locator(".language-picker summary").click();
    await page.locator('.language-picker a[lang="en"]').click();
    await expect(page).toHaveURL(new RegExp("/en/" + variant + "/#interior$"));
    await expect(page.locator(".edition")).not.toContainText(/[а-яё]/i);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}

test("A — выбор блюда и открытие его в меню", async ({ page }) => {
  await page.goto("./home-a/");
  await page.locator(".ed-choices button").last().click();
  await expect(page.locator(".ed-cut img")).toHaveAttribute("alt", "Крем-брюле");
  await page.locator(".ed-cut").click();
  await expect(page.locator(".dish-list li")).toHaveCount(1);
  await expect(page.locator(".dish-list li")).toContainText("Крем-брюле");
});

test("B — смена времени дня открывает подходящее действие", async ({ page }) => {
  await page.goto("./home-b/");
  const panels = page.locator(".ed-scene");
  for (const [index, path] of [[0, "/brunch/"], [2, "/rendez-vous/"]]) {
    const panel = panels.nth(index);
    await panel.locator("button").click();
    await expect(panel.locator("a")).toBeVisible();
    await expect(panel.locator("a")).toHaveAttribute("href", new RegExp(path + "$"));
    await expect(page.locator(".ed-scene a:visible")).toHaveCount(1);
  }
});

test("Появление при прокрутке и режим уменьшенного движения", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./home-b/");
  const shelf = page.locator(".ed-shelf > button").first();
  await expect(shelf).toHaveClass(/ed-waiting/);
  await shelf.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await expect(shelf).toHaveClass(/ed-in/);
  await expect(shelf).toHaveCSS("animation-name", "ed-open");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(shelf).toHaveCSS("animation-name", "none");
  await expect(page.locator(".ed-waiting")).toHaveCount(0);
});
