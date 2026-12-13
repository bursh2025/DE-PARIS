import http from "node:http";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream";
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep, join } from "node:path";
import { spawn } from "node:child_process";
import { receiveOrder, startNotifications } from "./orders.mjs";
const root = resolve("out"),
  port = Number(process.env.PORT || 4173);
const source = await readFile(join(root, "index.html"), "utf8");
const detected = source.match(/src="([^"]*?)\/_next\//)?.[1] || "";
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? detected;
const types = {
  ".mp4": "video/mp4",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".xml": "application/xml",
};
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(
      new URL(req.url, "http://127.0.0.1").pathname,
    );
    if (pathname === prefix + "/api/orders/") {
      await receiveOrder(req, res);
      return;
    }
    if (prefix && (pathname === "/" || pathname === prefix)) {
      res.writeHead(302, { Location: prefix + "/" }).end();
      return;
    }
    if (prefix && !pathname.startsWith(prefix + "/")) {
      res.writeHead(404).end();
      return;
    }
    let file = resolve(root, "." + pathname.slice(prefix.length));
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    const st = await stat(file);
    if (st.isDirectory()) file = join(file, "index.html");
    const { size } = await stat(file);
    const extension = extname(file);
    res.setHeader("Content-Type", types[extension] || "application/octet-stream");
    if (extension === ".mp4") {
      res.setHeader("Accept-Ranges", "bytes");
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
      if (range) {
        const start = Number(range[1]);
        const end = Math.min(Number(range[2] || size - 1), size - 1);
        if (start > end) {
          res.writeHead(416, { "Content-Range": "bytes */" + size }).end();
          return;
        }
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${size}`,
          "Content-Length": end - start + 1,
        });
        pipeline(createReadStream(file, { start, end }), res, () => {});
        return;
      }
      res.setHeader("Content-Length", size);
    }
    const streams = [createReadStream(file)];
    if (size > 1024 && [".html", ".js", ".css", ".json", ".txt", ".svg", ".xml"].includes(extension)) {
      res.setHeader("Vary", "Accept-Encoding");
      const encodings = req.headers["accept-encoding"] || "";
      const acceptsGzip = encodings.split(",").some(value => {
        const [name, quality = "1"] = value.trim().toLowerCase().split(/\s*;\s*q=/);
        return name === "gzip" && Number(quality) > 0;
      });
      if (acceptsGzip) {
        res.setHeader("Content-Encoding", "gzip");
        streams.push(createGzip());
      }
    }
    pipeline(...streams, res, () => {});
  } catch {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    createReadStream(join(root, "404.html"))
      .on("error", () => res.end())
      .pipe(res);
  }
});
const openBrowser = process.argv.includes("--open");
server.on("listening", () => {
  startNotifications();
  const url = "http://127.0.0.1:" + server.address().port + prefix + "/";
  console.log(url);
  if (openBrowser && process.platform === "win32") {
    const opener = spawn("explorer.exe", [url], {
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    });
    opener.on("error", () =>
      console.log("Откройте показанный адрес в браузере."),
    );
    opener.unref();
  }
});
server.once("error", (error) => {
  if (openBrowser && error.code === "EADDRINUSE") {
    server.listen(0, "127.0.0.1");
    return;
  }
  throw error;
});
server.listen(port, "127.0.0.1");
