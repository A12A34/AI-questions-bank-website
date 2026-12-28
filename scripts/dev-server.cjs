const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
const { handler } = require("../server/api.cjs");
const root = path.resolve(".");
const mime = { ".mjs": "text/javascript; charset=utf-8", ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2",
  ".woff": "font/woff", ".ttf": "font/ttf" };
http.createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  if (pathname.startsWith("/api/")) return handler(req, res);
  let name;
  try { name = decodeURIComponent(pathname); } catch { res.writeHead(400).end(); return; }
  if (name === "/") name = "/index.html";
  const file = path.resolve(root, "." + name);
  if (!/^\/(index\.html$|(?:js|css|vendor|images)\/)/.test(name) ||
      !file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end(); return;
  }
  res.setHeader("Content-Type", mime[path.extname(file)] || "application/octet-stream");
  fs.createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT || 3000), "127.0.0.1", () => console.log("Open http://localhost:" + (process.env.PORT || 3000)));
