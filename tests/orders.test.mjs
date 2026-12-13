import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";
import { receiveOrder, closeDatabase } from "../scripts/orders.mjs";
import { validateOrder } from "../lib/order-fields.mjs";

test("Даты, лимиты зала и скрытые поля", () => {
  const values = { date: "2099-02-29", guests: "201", time: "26:30", phone: "12", room: "invalid" };
  const { errors } = validateOrder("bankets", values);
  for (const key of Object.keys(values)) assert.ok(errors[key]);
  assert.equal(validateOrder("catering", { when: "unknown", date: "2001-01-01" }).data.date, undefined);
  assert.ok(validateOrder("catering", { when: "exact" }).errors.date);
  assert.ok(validateOrder("gift", { amount: "99.99" }).errors.amount);
});

test("Ужин на двоих учитывает время открытия, проверяет и объединяет пожелания", () => {
  const check = (date, time, wishes) => validateOrder("rendez-vous", { date, time, wishes, name: "Test", phone: "+375290000000" });
  assert.ok(check("2099-01-05", "11:59").errors.time);
  assert.ok(check("2099-01-03", "09:59").errors.time);
  assert.ok(check("2099-01-03", "10:00", ["unknown"]).errors.wishes);
  const weekend = check("2099-01-03", "10:00", ["quiet", "window", "quiet"]);
  assert.deepEqual(weekend.errors, {});
  assert.deepEqual(weekend.data.wishes, ["window", "quiet"]);
  assert.deepEqual(check("2099-01-05", "12:00").errors, {});
});

test("Сервер сохраняет заявку один раз и не выдаёт контакты", async t => {
  const dir = mkdtempSync(join(tmpdir(), "paris-test-"));
  const old = process.env.ORDERS_DIR;
  process.env.ORDERS_DIR = dir;
  const server = createServer(receiveOrder);
  t.after(() => {
    server.close();
    closeDatabase();
    if (old === undefined) delete process.env.ORDERS_DIR;
    else process.env.ORDERS_DIR = old;
    rmSync(dir, { recursive: true });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port + "/api/orders/";
  const token = randomBytes(18).toString("hex");
  const post = (amount, lang = "ru") => fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ section: "gift", lang, token: lang === "ru" ? token : randomBytes(18).toString("hex"),
      values: { amount, name: "Test", phone: "+375290000000", email: "test@example.com", method: "pickup" } }),
  });
  assert.equal((await fetch(url, { method: "HEAD" })).status, 204);
  assert.equal((await post("99")).status, 422);
  const receipt = await (await post("100")).json();
  assert.match(receipt.id, /^[A-F0-9]{10}$/);
  assert.deepEqual(Object.keys(receipt), ["id"]);
  closeDatabase();
  assert.deepEqual(await (await post("100")).json(), receipt);
  assert.equal((await post("150")).status, 409);
  for (const lang of ["fr", "zh"]) assert.match((await (await post("100", lang)).json()).id, /^[A-F0-9]{10}$/);
  assert.equal((await fetch(url)).status, 405);
});

test("Очередь Telegram отправляет каждую новую заявку один раз и повторяет после ошибки", async t => {
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  const { prepareQueue, deliverNext } = await import("../scripts/telegram.mjs");
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec("CREATE TABLE orders(id TEXT PRIMARY KEY, section TEXT, lang TEXT, details TEXT)");
  const insert = db.prepare("INSERT OR IGNORE INTO orders VALUES (?,?,?,?)");
  const config = { chatId: "-123" };
  const details = JSON.stringify({ name: "Test", phone: "+375290000000", method: "pickup", room: "main", format: "buffet" });
  insert.run("old", "gift", "ru", details);
  prepareQueue(db, config);
  for (const section of ["gift", "bankets", "catering"]) {
    insert.run(section, section, "en", details);
    insert.run(section, section, "en", details);
  }
  const sent = [];
  const send = async (target, text) => {
    assert.equal(target.chatId, config.chatId);
    sent.push(text);
    return { messageId: sent.length };
  };
  await deliverNext(db, config, async () => ({ retryAfter: 65 }));
  assert.ok(db.prepare("SELECT due FROM telegram_queue WHERE order_id='gift'").get().due > Date.now() + 60000);
  await deliverNext(db, { chatId: "-456" }, send);
  assert.equal(sent.length, 0);
  await deliverNext(db, config, send);
  await deliverNext(db, config, send);
  assert.match(sent[0], /Банкет .*\nЗал — Основной зал/);
  assert.match(sent[1], /Кейтеринг .*\nФормат — Фуршет/);
  db.exec("UPDATE telegram_queue SET due=0");
  await deliverNext(db, config, send);
  await deliverNext(db, config, send);
  assert.match(sent[2], /Сертификат .*\nСпособ получения — Заберу в ресторане/);
  assert.equal(sent.length, 3);
  insert.run("dinner", "rendez-vous", "en", JSON.stringify({
    name: "Test", phone: "+375290000000", date: "2099-01-05", time: "19:00",
    wishes: ["quiet", "dessert"], comments: "Test note",
  }));
  await deliverNext(db, config, send);
  assert.match(sent[3], /Вечер для «да» · Ужин на двоих/);
  assert.match(sent[3], /Дата ужина — 2099-01-05\nВремя в Минске — 19:00/);
  assert.match(sent[3], /Пожелания — В тихом месте, Десерт по знаку\nДругие пожелания — Test note/);
  assert.ok(sent.every(text => text.includes("Телефон — +375290000000")));
});
