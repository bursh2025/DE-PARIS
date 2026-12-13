import { expect, test } from "@playwright/test";

test("Расписание использует минский день и открывается с клавиатуры", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.clock.setFixedTime(new Date("2026-12-11T22:30:00Z"));
  await page.goto("./");
  const hours = page.locator(".cover-hours button");
  await expect(hours).toContainText("Сегодня 10:00–00:00");
  await hours.press("Enter");
  const schedule = page.locator("#weekly-hours");
  await expect(schedule).toBeInViewport({ ratio: 1 });
  await expect(schedule).toContainText("12:00–00:00");
  await page.keyboard.press("Escape");
  await expect(schedule).toBeHidden();
  await expect(hours).toBeFocused();
  await expect(page.locator(".direction-delivery")).toBeVisible();
});

test("Тема сохраняется на странице услуги и при переходе на английский", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("./");
  await expect(page.locator(".dish-in-hand .layer-plate-hand img")).toBeVisible();
  await expect(page.locator(".dish-in-hand .layer-dish img")).toBeVisible();
  await expect(page.locator(".dish-in-hand")).toHaveCSS("animation-name", "none");
  await page.getByRole("button", { name: "Светлая тема" }).click();
  await page.locator(".direction-cards").getByRole("link", { name: "Сертификат" }).click();
  await expect(page.getByRole("heading", { name: "Подарочный сертификат", exact: true })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.locator(".language-picker summary").click();
  await page.locator('.language-picker a[lang="en"]').click();
  await expect(page).toHaveURL(/\/en\/gift\/$/);
  await expect(page.getByRole("button", { name: "Light theme" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Light theme" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Light theme" })).toHaveAttribute("aria-pressed", "false");
});

const inputs = {
  gift: { amount: "150", method: "pickup", email: "test@example.com" },
  catering: { occasion: "other", format: "custom", when: "unknown", budget: "unknown", hookah: "no" },
  bankets: { date: "2099-12-10", time: "16:30", guests: "30", room: "main" },
};

for (const [section, values] of Object.entries(inputs)) {
  test("Заявка на сайте — " + section, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const submissions = [];
    await page.route("**/api/orders/", async route => {
      if (route.request().method() === "HEAD") return route.continue();
      submissions.push(route.request().postDataJSON());
      if (submissions.length === 1) return route.abort();
      await route.fulfill({ json: { id: "TEST-123" } });
    });
    await page.goto("./");
    await page.locator('.direction-cards a[href$="/' + section + '/"]').click();
    const first = page.locator(".service-faq details").first();
    await first.locator("summary").click();
    await expect(first.locator("p")).toBeVisible();
    await page.locator(".service-cover .service-action").click();
    await expect(page).toHaveURL(new RegExp("/" + section + "/#order$"));
    expect(await page.locator("#order").evaluate(el => el.offsetHeight)).toBeLessThan(812);
    expect(await page.locator("#order fieldset").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(page.locator('.service-page a[href*="tilda.ws"]')).toHaveCount(0);
    const submit = page.locator("#order button[type=submit]");
    await submit.click();
    await expect(page.locator("#order-phone")).toHaveAttribute("aria-invalid", "true");
    if (section === "catering") {
      await page.selectOption("#order-when", "exact");
      await page.fill("#order-date", "2000-01-01");
      await submit.click();
      await expect(page.locator("#error-date")).toBeVisible();
    }
    if (section === "gift") {
      await page.fill("#order-amount", "99");
      await submit.click();
      await expect(page.locator("#error-amount")).toContainText("100 BYN");
    }
    const data = { ...values, name: "Test", phone: "+375290000000" };
    for (const [key, value] of Object.entries(data)) {
      const field = page.locator("#order-" + key);
      if (await field.evaluate(element => element.tagName === "SELECT")) await field.selectOption(value);
      else await field.fill(value);
    }
    await submit.click();
    await expect(page.locator("#order [role=alert]")).toBeVisible();
    await expect(page.locator("#order-phone")).toHaveValue(data.phone);
    await submit.click();
    await expect(page.locator(".order-receipt")).toContainText("TEST-123");
    expect(submissions).toHaveLength(2);
    expect(submissions[0]).toEqual(submissions[1]);
    expect(submissions[0].values).toEqual(data);
    expect(submissions[0].section).toEqual(section);
    await page.getByRole("button", { name: "Новая заявка" }).click();
    await expect(page.locator("#order-name")).toHaveValue("");
  });
}

test("Статическая версия без сервера предлагает позвонить", async ({ page }) => {
  await page.route("**/api/orders/", route => route.fulfill({ status: 404 }));
  await page.goto("./en/gift/#order");
  await expect(page.locator("#order")).toContainText("Online requests are unavailable");
  await expect(page.locator("#order button")).toBeDisabled();
  await expect(page.locator("#order a")).toHaveAttribute("href", /^tel:/);
});

test("На узком экране навигация, меню и бранчи идут в два столбца", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./menu/");
  await page.locator(".mobile-toggle").click();
  const columns = el => getComputedStyle(el).gridTemplateColumns.split(" ").length;
  expect(await page.locator("#mobile-nav").evaluate(columns)).toBe(2);
  await page.keyboard.press("Escape");
  for (const section of ["menu", "brunch"]) {
    if (section === "brunch") await page.goto("./brunch/");
    const list = page.locator(".dish-list").first();
    await expect(list).toBeVisible();
    expect(await list.evaluate(columns)).toBe(2);
    expect(await list.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

