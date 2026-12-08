import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("Карточка ссылки и canonical доступны в статическом HTML каждой страницы", async ({ page, request }) => {
  await page.goto("./");
  const site = new URL(await page.locator("link[rel=canonical]").getAttribute("href"));
  const image = new URL("social/cafe-de-paris.jpg", site).href;
  expect(site.protocol).toBe("https:");
  if (!process.env.SITE_URL || new URL(process.env.SITE_URL).origin === "https://bursh2025.github.io") {
    expect(site.href).toBe("https://bursh2025.github.io/cafe-de-paris-minsk/");
  }
  const asset = await request.get("social/cafe-de-paris.jpg");
  expect(asset.status()).toBe(200);
  expect(asset.headers()["content-type"]).toMatch(/^image\/jpeg/);

  for (const route of ["./", "menu/", "brunch/", "rendez-vous/", "visit/"]) {
    await page.goto(route);
    const url = new URL(route, site).href;
    const head = page.locator("head");
    const og = (property) => head.locator('meta[property="og:' + property + '"]');
    const twitter = (name) => head.locator('meta[name="twitter:' + name + '"]');
    const title = await page.title();
    const description = await head.locator("meta[name=description]").getAttribute("content");
    await expect(head.locator("link[rel=canonical]")).toHaveAttribute("href", url);
    await expect(og("url")).toHaveAttribute("content", url);
    await expect(og("title")).toHaveAttribute("content", title);
    await expect(twitter("title")).toHaveAttribute("content", title);
    await expect(og("description")).toHaveAttribute("content", description);
    await expect(twitter("description")).toHaveAttribute("content", description);
    await expect(og("image")).toHaveAttribute("content", image);
    await expect(twitter("image")).toHaveAttribute("content", image);
    await expect(og("image:width")).toHaveAttribute("content", "1200");
    await expect(og("image:height")).toHaveAttribute("content", "630");
    await expect(og("image:type")).toHaveAttribute("content", "image/jpeg");
    await expect(twitter("card")).toHaveAttribute("content", "summary_large_image");
    await expect(head.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  }
});
