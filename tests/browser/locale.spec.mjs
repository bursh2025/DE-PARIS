import { expect, test } from "@playwright/test";

test.describe("English browser", () => {
  test.use({ locale: "en-GB", viewport: { width: 390, height: 844 } });

  test("opens the corresponding English page and remembers a manual Russian choice", async ({ page, baseURL }) => {
    await page.goto("visit/?from=map#visit");
    await expect(page).toHaveURL(new URL("en/visit/?from=map#visit", baseURL).href);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { name: "8 Karla Marksa Street" })).toBeVisible();
    await page.locator(".language-picker summary").click();
    await page.locator('.language-picker a[lang="ru"]').click();
    await expect(page).toHaveURL(new URL("visit/?from=map#visit", baseURL).href);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await page.goto("menu/");
    await expect(page).toHaveURL(new URL("menu/", baseURL).href);
    await expect(page.locator(".language-picker summary")).toBeVisible();
  });
});

test.describe("Russian browser", () => {
  test.use({ locale: "ru-RU" });

  test("opens Russian by default and remembers English across visits", async ({ page, baseURL }) => {
    await page.goto("./");
    await expect(page).toHaveURL(baseURL);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await page.locator(".language-picker summary").click();
    await page.locator('.language-picker a[lang="en"]').click();
    await expect(page).toHaveURL(new URL("en/", baseURL).href);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const navigation = page.getByRole("navigation", { name: "Main navigation" });
    await navigation.getByRole("link", { name: "Brunch" }).click();
    await expect(page).toHaveURL(new URL("en/brunch/", baseURL).href);
    await page.goto("./");
    await expect(page).toHaveURL(new URL("en/", baseURL).href);
  });
});

test("unknown browser language keeps Russian and direct English URLs stay English", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, locale: "de-DE" });
  try {
    const page = await context.newPage();
    await page.goto("brunch/");
    await expect(page).toHaveURL(new URL("brunch/", baseURL).href);
    await page.goto("en/brunch/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  } finally {
    await context.close();
  }
});

test("all languages have canonical and alternate links without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    // This check only needs server-rendered HTML, not 20 sets of media and fonts.
    await context.route("**/*", route => route.request().resourceType() === "document"
      ? route.continue() : route.abort());
    const page = await context.newPage();
    for (const route of ["./", "menu/", "brunch/", "rendez-vous/", "visit/"]) {
      const english = route === "./" ? "en/" : "en/" + route;
      for (const [lang, target] of [["ru", route], ["en", english], ["fr", english.replace("en/", "fr/")], ["zh", english.replace("en/", "zh/")]]) {
        await page.goto(target, { waitUntil: "domcontentloaded" });
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        const canonical = new URL(await page.locator('link[rel="canonical"]').getAttribute("href"));
        const ru = new URL(await page.locator('link[hreflang="ru"]').getAttribute("href"));
        const en = new URL(await page.locator('link[hreflang="en"]').getAttribute("href"));
        expect(en.pathname.replace("/en/", "/")).toBe(ru.pathname);
        const code = lang === "zh" ? "zh-Hans" : lang;
        await expect(page.locator('link[hreflang="' + code + '"]')).toHaveAttribute("href", canonical.href);
        expect(canonical.pathname.replace(/^(.+)?\/(en|fr|zh)\//, "$1/")).toBe(ru.pathname);
        await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", ru.href);
      }
    }
  } finally {
    await context.close();
  }
});

for (const [locale, lang, other, query, dish] of [
  ["zh-CN", "zh", "fr", "生蚝", "哈桑生蚝"],
  ["fr-CA", "fr", "zh", "huitre", "Huître de Khassan"],
]) {
  test.describe(locale, () => {
    test.use({ locale, viewport: { width: 375, height: 667 } });
    test("detects language, searches the menu and persists a manual preference", async ({page, baseURL}) => {
      await page.goto("menu/?from=qr#carte");
      await expect(page).toHaveURL(new URL(lang + "/menu/?from=qr#carte", baseURL).href);
      await page.getByRole("searchbox").fill(query);
      await expect(page.locator(".dish-list li").filter({hasText: dish})).toHaveCount(1);
      await page.locator(".language-picker summary").click();
      await page.locator('.language-picker a[lang="' + other + '"]').click();
      await expect(page).toHaveURL(new URL(other + "/menu/?from=qr#carte", baseURL).href);
      await page.goto("brunch/");
      await expect(page).toHaveURL(new URL(other + "/brunch/", baseURL).href);
    });

    test("keeps order codes unchanged when translating the form", async ({page}) => {
      let payload;
      await page.route("**/api/orders/", async route => {
        if (route.request().method() === "HEAD") return route.fulfill({status: 204});
        payload = route.request().postDataJSON();
        await route.fulfill({json: {id: "TEST-123"}});
      });
      await page.goto(lang + "/catering/#order");
      await page.locator("#order-name").fill(lang === "zh" ? "小林" : "Émile");
      await page.locator("#order-phone").fill("+375290000000");
      for (const [key, value] of Object.entries({occasion:"wedding",format:"buffet",when:"week",budget:"unknown",hookah:"yes"})) {
        await page.locator("#order-" + key).selectOption(value);
      }
      await page.locator("#order button[type=submit]").click();
      await expect(page.locator(".order-receipt")).toContainText("TEST-123");
      expect(payload.lang).toBe(lang);
      expect(payload.values.hookah).toBe("yes");
    });
  });
}
