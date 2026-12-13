import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { request } from "node:https";
import { visibleFields } from "../lib/order-fields.mjs";

export function telegramConfig() {
  if (process.env.TELEGRAM_DISABLED === "1" || process.env.NODE_TEST_CONTEXT) return null;
  let token = process.env.TELEGRAM_BOT_TOKEN;
  let chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token && !chatId) {
    try {
      ({ token, chatId } = JSON.parse(readFileSync(join(homedir(), ".cafe-de-paris", "telegram.json"), "utf8")));
    } catch (error) {
      if (error.code !== "ENOENT") console.error("Не удалось прочитать настройки Telegram.");
      return null;
    }
  }
  if (!/^\d+:[A-Za-z0-9_-]+$/.test(token) || !/^-?\d+$/.test(chatId)) {
    console.error("Проверьте настройки Telegram.");
    return null;
  }
  return { token, chatId: String(chatId) };
}

const titles = { gift: "Сертификат", bankets: "Банкет", catering: "Кейтеринг", "rendez-vous": "Вечер для «да» · Ужин на двоих" };
export function orderText(row) {
  const values = JSON.parse(row.details);
  const lines = [titles[row.section] + " · №" + row.id + " · " + row.lang.toUpperCase()];
  for (const field of visibleFields(row.section, values, false)) {
    const value = values[field.key];
    if (!value) continue;
    const label = field.type === "multiple"
      ? field.options.filter(([key]) => value.includes(key)).map(([, ru]) => ru).join(", ")
      : field.options?.find(([key]) => key === value)?.[1] || value;
    lines.push(field.label + " — " + label.replace(/[\x00-\x1f\x7f-\x9f\u2028-\u202e\u2066-\u2069]/g, " "));
  }
  return lines.join("\n");
}

// Use a fixed HTTPS host and never log the request URL or Telegram error body.
export function sendTelegram({ token, chatId }, text) {
  return new Promise((resolve, reject) => {
    const req = request({
      hostname: "api.telegram.org", path: "/bot" + token + "/sendMessage",
      method: "POST", headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15000),
    }, res => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", chunk => { body += chunk; });
      res.on("error", reject);
      res.on("end", () => {
        try {
          const { ok, result, parameters } = JSON.parse(body);
          if (ok && result?.message_id && String(result.chat.id) === chatId) {
            resolve({ messageId: result.message_id });
          } else {
            resolve({ retryAfter: parameters?.retry_after });
          }
        } catch { reject(new Error("Invalid Telegram response")); }
      });
    });
    req.on("error", reject);
    req.end(JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } }));
  });
}

export function prepareQueue(db, config) {
  db.exec("CREATE TABLE IF NOT EXISTS telegram_queue (" +
    "order_id TEXT PRIMARY KEY REFERENCES orders(id), chat_id TEXT NOT NULL," +
    "due INTEGER DEFAULT 0, attempts INTEGER DEFAULT 0, message_id INTEGER)");
  if (!config) return;
  // A connection-local trigger commits the notification together with a new order.
  db.exec("CREATE TEMP TABLE destination(chat_id TEXT)");
  db.prepare("INSERT INTO destination VALUES (?)").run(config.chatId);
  db.exec("CREATE TEMP TRIGGER notify_order AFTER INSERT ON orders BEGIN " +
    "INSERT INTO telegram_queue(order_id,chat_id) SELECT NEW.id,chat_id FROM destination; END");
}

export async function deliverNext(db, config, send = sendTelegram) {
  const now = Date.now();
  // Claim one message. A stopped worker's claim expires after a minute.
  const item = db.prepare("UPDATE telegram_queue SET due=?, attempts=attempts+1 WHERE order_id=(" +
    "SELECT order_id FROM telegram_queue WHERE chat_id=? AND message_id IS NULL AND due<=? " +
    "ORDER BY due,rowid LIMIT 1) RETURNING order_id, attempts")
    .get(now + 60000, config.chatId, now);
  if (!item) return;
  const row = db.prepare("SELECT * FROM orders WHERE id=?").get(item.order_id);
  const result = await send(config, orderText(row)).catch(() => ({}));
  if (result.messageId) {
    db.prepare("UPDATE telegram_queue SET message_id=? WHERE order_id=?").run(result.messageId, row.id);
  } else {
    const delay = Math.max(result.retryAfter || 0, Math.min(3600, 30 * 2 ** Math.min(7, item.attempts - 1)));
    db.prepare("UPDATE telegram_queue SET due=? WHERE order_id=?").run(Date.now() + delay * 1000, row.id);
    console.warn("Telegram · №%s · повтор через %d с", row.id, delay);
  }
}
