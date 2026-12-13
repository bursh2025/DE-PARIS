import { homedir } from "node:os";
import { mkdirSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { randomBytes } from "node:crypto";
import { deliverNext, orderText, prepareQueue, telegramConfig } from "./telegram.mjs";
import { validateOrder } from "../lib/order-fields.mjs";

const telegram = telegramConfig();
let database;
function openDatabase() {
  if (database) return database;
  const dir = resolve(process.env.ORDERS_DIR || join(homedir(), ".cafe-de-paris", "orders"));
  for (const root of [resolve("out"), resolve("public")]) {
    if ((dir + sep).toLowerCase().startsWith((root + sep).toLowerCase())) {
      throw new Error("Choose a private ORDERS_DIR outside out and public");
    }
  }
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  const db = new DatabaseSync(join(dir, "orders.sqlite"));
  db.exec(`PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, token TEXT UNIQUE NOT NULL, created TEXT NOT NULL,
      section TEXT NOT NULL, lang TEXT NOT NULL, details TEXT NOT NULL
    )`);
  prepareQueue(db, telegram);
  database = db;
  return db;
}

export function closeDatabase() {
  database?.close();
  database = undefined;
}

export function startNotifications() {
  if (!telegram) return;
  async function tick() {
    try {
      await deliverNext(openDatabase(), telegram);
    } catch {
      console.error("Не удалось обработать очередь Telegram. Проверьте доступ к базе заявок.");
    }
    setTimeout(tick, 3200).unref();
  }
  void tick();
}

const limits = new Map();
function rateLimited(address) {
  const now = Date.now();
  for (const [ip, entry] of limits) if (entry.until <= now) limits.delete(ip);
  const entry = limits.get(address) || { count: 0, until: now + 60000 };
  limits.set(address, entry);
  return ++entry.count > 20;
}

export async function receiveOrder(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  const respond = (status, body = {}) => {
    res.statusCode = status;
    res.end(JSON.stringify(body));
  };
  if (req.method === "HEAD") return respond(204);
  if (req.method !== "POST") return respond(405);
  if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "")) return respond(415);
  if (req.headers["sec-fetch-site"] === "cross-site") return respond(403);
  if (rateLimited(req.socket.remoteAddress)) return respond(429);
  let body;
  try {
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 16384) return respond(413);
      chunks.push(chunk);
    }
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return respond(400);
  }
  const { section, values, token, lang } = body || {};
  if (!["gift","bankets","catering","rendez-vous"].includes(section) || !["ru","en","zh","fr"].includes(lang) ||
      !values || typeof values !== "object" || Array.isArray(values) ||
      typeof token !== "string" || !/^[0-9a-f-]{36}$/i.test(token)) return respond(400);
  const { data, errors } = validateOrder(section, values, lang !== "ru");
  if (Object.keys(errors).length) return respond(422, { errors });
  try {
    const db = openDatabase();
    const details = JSON.stringify(data);
    const id = randomBytes(5).toString("hex").toUpperCase();
    db.prepare(`INSERT INTO orders (id,token,created,section,lang,details)
      VALUES (?,?,?,?,?,?) ON CONFLICT(token) DO NOTHING`)
      .run(id, token, new Date().toISOString(), section, lang, details);
    const saved = db.prepare("SELECT id, section, details FROM orders WHERE token = ?").get(token);
    if (saved.details !== details || saved.section !== section) return respond(409);
    return respond(200, { id: saved.id });
  } catch {
    return respond(503);
  }
}

export function printOrders() {
  const rows = openDatabase().prepare(`SELECT orders.*, q.order_id, q.message_id FROM orders
    LEFT JOIN telegram_queue q ON q.order_id=orders.id ORDER BY created DESC LIMIT 50`).all();
  if (!rows.length) console.log("Заявок пока нет.");
  for (const row of rows) {
    const status = row.message_id ? "отправлено" : row.order_id ? "в очереди" : "отключено";
    console.log("\n%s · Telegram — %s\n%s", row.created, status, orderText(row));
  }
}
