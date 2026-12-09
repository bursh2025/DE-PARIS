import { expect, test } from "@playwright/test";

test.describe("English browser", () => {
  test.use({ locale: "en-GB", viewport: { width: 390, height: 844 } });

  test("opens the corresponding English page and remembers a manual Russian choice", async ({ page, baseURL }) => {
    await page.goto("visit/?from=map#visit");
    await expect(page).toHaveURL(new URL("en/visit/?from=map#visit", baseURL).href);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { name: "8 Karla Marksa Street" })).toBeVisible();
    await page.getByRole("link", { name: "Русская версия" }).click();
    await expect(page).toHaveURL(new URL("visit/?from=map#visit", baseURL).href);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await page.goto("menu/");
    await expect(page).toHaveURL(new URL("menu/", baseURL).href);
    await expect(page.getByRole("link", { name: "English version" })).toBeVisible();
  });
});

test.describe("Russian browser", () => {
  test.use({ locale: "ru-RU" });

  test("opens Russian by default and remembers English across visits", async ({ page, baseURL }) => {
    await page.goto("./");
    await expect(page).toHaveURL(baseURL);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await page.getByRole("link", { name: "English version" }).click();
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

test("both sets of pages have correct HTML language and alternate links without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const route of ["./", "menu/", "brunch/", "rendez-vous/", "visit/"]) {
      const english = route === "./" ? "en/" : "en/" + route;
      for (const [lang, target] of [["ru", route], ["en", english]]) {
        await page.goto(target);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        const canonical = new URL(await page.locator('link[rel="canonical"]').getAttribute("href"));
        const ru = new URL(await page.locator('link[hreflang="ru"]').getAttribute("href"));
        const en = new URL(await page.locator('link[hreflang="en"]').getAttribute("href"));
        expect(en.pathname.replace("/en/", "/")).toBe(ru.pathname);
        expect(canonical.href).toBe((lang === "en" ? en : ru).href);
        await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", ru.href);
      }
    }
  } finally {
    await context.close();
  }
});
