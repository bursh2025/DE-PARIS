import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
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
