#!/usr/bin/env node
/**
 * Vorschau der statischen Version wie auf GitHub Pages:  npm run preview:pages
 * Liefert dist-pages/ unter http://localhost:4173/dalton-flow/ aus (nur lokal, nur GET).
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist-pages");
const base = process.env.PAGES_BASE_PATH ?? "/dalton-flow";
const port = Number(process.env.PORT || 4173);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".json": "application/json" };

if (!existsSync(root)) {
  console.error("dist-pages/ fehlt – zuerst `npm run build:pages` ausführen.");
  process.exit(1);
}

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname === "/" && base) return res.writeHead(302, { Location: `${base}/` }).end();
  if (base && !url.pathname.startsWith(base)) return res.writeHead(404).end("Not found");
  let rel = decodeURIComponent(url.pathname.slice(base.length)) || "/";
  let file = path.join(root, path.normalize(rel));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!rel.endsWith("/")) return res.writeHead(301, { Location: `${url.pathname}/` }).end();
    file = path.join(file, "index.html");
  }
  if (!existsSync(file)) {
    res.writeHead(404, { "Content-Type": TYPES[".html"] });
    return res.end(readFileSync(path.join(root, "404.html")));
  }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
}).listen(port, () => console.log(`Vorschau: http://localhost:${port}${base}/`));
