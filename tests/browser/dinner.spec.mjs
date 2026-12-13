import { expect, test } from "@playwright/test";

for (const [width, route] of [[320, "rendez-vous/"], [390, "rendez-vous/"], [1440, "en/rendez-vous/"]]) {
  test("Dinner request with preferences at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(route);
    await page.locator('.date-cover a[href="#order"]').click();
    const form = page.locator("#order form");
    const submit = form.locator('[type="submit"]');
    await submit.click();
    await expect(form.locator("[aria-invalid=true]")).toHaveCount(4);
    await form.locator('[name="name"]').fill("Test");
    await form.locator('[name="phone"]').fill("+375290000000");
    await form.locator('[name="date"]').fill("2099-01-05");
    await form.locator('[name="time"]').fill("19:00");
    await form.locator(".wish-options button").first().click();
    await form.locator(".wish-options button").last().click();
    await form.locator("textarea").fill("Test note");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.route("**/api/orders/", request => request.fulfill({ status: 503, json: {} }), { times: 1 });
    await submit.click();
    await expect(form.getByRole("alert")).toBeVisible();
    await expect(form.locator("[aria-pressed=true]")).toHaveCount(2);
    const pending = page.waitForRequest(req => req.method() === "POST");
    await submit.click();
    expect((await pending).postDataJSON()).toMatchObject({
      section: "rendez-vous",
      values: { name: "Test", phone: "+375290000000", date: "2099-01-05", time: "19:00",
        wishes: ["window", "surprise"], comments: "Test note" },
    });
    await expect(page.locator(".order-receipt")).toContainText(/№ [A-F0-9]{10}/);
  });
}
