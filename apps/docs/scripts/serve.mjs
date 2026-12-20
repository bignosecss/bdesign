#!/usr/bin/env node
/**
 * Serve the static export under /bdesign for Playwright, with no extra dependency.
 *
 * Reads files from out/ only; writes nothing. Requests outside /bdesign/ are
 * rejected with 404, and unknown or missing paths return out/404.html with status
 * 404 (matching GitHub Pages) so the not-found page can be exercised locally.
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../out/", import.meta.url));
const NOT_FOUND = join(ROOT, "404.html");
const PORT = 4173;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".vtt": "text/vtt",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://127.0.0.1");
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400, { "content-type": "text/plain" });
    response.end("bad request");
    return;
  }

  if (!pathname.startsWith("/bdesign")) {
    response.writeHead(404).end("not found");
    return;
  }
  pathname = pathname.slice("/bdesign".length) || "/";

  let file = resolve(ROOT, `.${normalize(pathname)}`);
  if (file !== resolve(ROOT) && !file.startsWith(resolve(ROOT) + sep)) {
    response.writeHead(404).end("not found");
    return;
  }

  let status = 200;
  try {
    const info = await stat(file);
    if (info.isDirectory()) file = join(file, "index.html");
  } catch {
    status = 404;
    file = NOT_FOUND;
  }

  let body;
  try {
    body = await readFile(file);
  } catch {
    status = 404;
    try {
      body = await readFile(NOT_FOUND);
    } catch {
      response.writeHead(404, { "content-type": "text/plain" });
      response.end("not found");
      return;
    }
  }

  response.writeHead(status, {
    "content-type": TYPES[extname(file)] ?? "application/octet-stream",
  });
  response.end(body);
}).listen(PORT, "127.0.0.1", () => {
  console.log(`docs static server: http://127.0.0.1:${PORT}/bdesign/`);
});
