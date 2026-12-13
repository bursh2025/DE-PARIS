import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { getMenu, getRibbonDishes, menuMatchesQuery, formatMenuPrice } from "../lib/menu-language.js";
const menu = JSON.parse(
  await readFile(new URL("../data/menu.json", import.meta.url), "utf8"),
);
test("Основное меню, бранчи, источники и единицы", () => {
  assert.ok(menu.filter((item) => item.category !== "Бранчи").length >= 20);
  assert.ok(menu.filter((item) => item.category === "Бранчи").length >= 2);
  assert.equal(
    new Set(menu.map((item) => item.category + "|" + item.name)).size,
    menu.length,
  );
  for (const item of menu) {
    assert.ok(item.name.trim() && item.category.trim());
    assert.match(item.source, /^https:\/\//);
    assert.ok(
      item.price === null || (Number.isFinite(item.price) && item.price > 0),
    );
    assert.ok(
      item.grams === null || (Number.isInteger(item.grams) && item.grams > 0),
    );
  }
});

for (const lang of ["en", "fr", "zh"]) test("Menu translations preserve all dishes, prices and units: " + lang, () => {
  const ru = getMenu("ru");
  const localized = getMenu(lang);
  assert.equal(ru.length, menu.length);
  assert.equal(localized.length, menu.length);
  for (const [i, source] of menu.entries()) {
    const dish = localized[i];
    assert.equal(ru[i].name, source.name);
    assert.equal(dish.nameKey, source.name);
    assert.equal(dish.categoryKey, source.category);
    for (const key of ["price", "grams", "source", "photo"]) assert.equal(dish[key], source[key]);
    for (const value of [dish.name, dish.category, dish.priceContext, dish.portion].filter(Boolean)) {
      assert.doesNotMatch(value, /\p{Script=Cyrillic}/u);
    }
    if (source.portion) assert.deepEqual(dish.portion.match(/\d+/g), source.portion.match(/\d+/g));
    assert.ok(menuMatchesQuery(dish, source.name));
    assert.ok(menuMatchesQuery(ru[i], dish.name));
  }
  assert.equal(new Set(localized.map((item) => item.name)).size, localized.length);
  assert.equal(getRibbonDishes(lang).length, 7);
  assert.ok(getRibbonDishes(lang).every((name) => localized.some((dish) => dish.name === name)));
  assert.ok(menuMatchesQuery(getMenu("en").find((d) => d.name === "Crème brûlée"), "creme brulee"));
  assert.ok(menuMatchesQuery(ru.find((d) => d.name.startsWith("Говяжьи щёки")), "щеки"));
  assert.equal(formatMenuPrice(42.5, "en"), "42.5");
  assert.equal(formatMenuPrice(42.5, "ru"), "42,5");
});
test("Фотосцены имеют оптимизированные настольный и мобильный WebP", async () => {
  for (const id of [
    "salon",
    "bar",
    "escargots",
    "octopus",
    "champagne",
    "steak",
    "brunch",
    "occasion",
    "couple",
    "oysters",
    "ravioli",
    "creme-brulee",
    "ribeye",
    "risotto",
  ]) {
    for (const suffix of ["", "-sm"]) {
      const url = new URL(
        "../public/images/" + id + suffix + ".webp",
        import.meta.url,
      );
      const bytes = await readFile(url);
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
      assert.ok((await stat(url)).size < (suffix ? 145000 : 400000));
    }
  }
});
