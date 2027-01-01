#!/usr/bin/env node
/**
 * Serve the static export from the root for Playwright, Markdown endpoints and
 * the SEO audit, with no extra dependency.
 *
 * Reads files from out/ only; writes nothing. The 301 redirect manifest built
 * from content/en/routes.json is applied before the filesystem so legacy
 * /components|foundations|patterns|resources aliases, removed ai-chat pages and
 * renamed component pages get a real permanent redirect in one hop. Unknown or missing paths return
 * out/404.html with status 404 (matching the production nginx vhost) so the
 * not-found page can be exercised locally. Text assets (HTML, CSS, JS, JSON,
 * SVG, XML, Markdown, plain text) are gzip-compressed when the client accepts
 * gzip, with Vary: Accept-Encoding; the tracked nginx snippet mirrors this.
 * Site security headers from scripts/lib/security-headers.mjs are sent on every
 * response so same-origin template preview iframes behave like production.
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { buildRedirectManifest, redirectMap } from "./lib/redirects.mjs";
import { SECURITY_HEADERS } from "./lib/security-headers.mjs";

const ROOT = fileURLToPath(new URL("../out/", import.meta.url));
const NOT_FOUND = join(ROOT, "404.html");
const PORT = Number(process.env.PORT) || 4173;
const REDIRECTS = redirectMap(buildRedirectManifest());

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
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".conf": "text/plain; charset=utf-8",
};

const COMPRESSIBLE = new Set([
  ".html",
  ".css",
  ".js",
  ".json",
  ".svg",
  ".xml",
  ".txt",
  ".md",
  ".vtt",
  ".conf",
]);

const gzipCache = new Map();

function writeHead(response, status, headers = {}) {
  response.writeHead(status, { ...SECURITY_HEADERS, ...headers });
}

function acceptsGzip(request) {
  const header = request.headers["accept-encoding"];
  if (typeof header !== "string" || header.length === 0) return false;
  return header.split(",").some((part) => {
    const [encoding, ...params] = part.trim().toLowerCase().split(";");
    if (encoding !== "gzip" && encoding !== "*") return false;
    const q = params.map((param) => param.trim()).find((param) => param.startsWith("q="));
    return !q || Number(q.slice(2)) > 0;
  });
}

function gzipCached(file, body, mtimeMs) {
  const key = `${file}\u0000${mtimeMs ?? 0}\u0000${body.length}`;
  const cached = gzipCache.get(key);
  if (cached) return cached;
  const compressed = gzipSync(body, { level: 6 });
  if (gzipCache.size >= 256) gzipCache.clear();
  gzipCache.set(key, compressed);
  return compressed;
}

createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://127.0.0.1");
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    writeHead(response, 400, { "content-type": "text/plain" });
    response.end("bad request");
    return;
  }

  const redirectTarget = REDIRECTS.get(pathname);
  if (redirectTarget) {
    writeHead(response, 301, {
      location: redirectTarget,
      "content-type": "text/plain; charset=utf-8",
    });
    response.end(`Moved Permanently: ${redirectTarget}\n`);
    return;
  }

  let file = resolve(ROOT, `.${normalize(pathname)}`);
  if (file !== resolve(ROOT) && !file.startsWith(resolve(ROOT) + sep)) {
    writeHead(response, 404);
    response.end("not found");
    return;
  }

  let status = 200;
  let mtimeMs = null;
  try {
    let info = await stat(file);
    if (info.isDirectory()) {
      file = join(file, "index.html");
      info = await stat(file);
    }
    mtimeMs = info.mtimeMs;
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
      file = NOT_FOUND;
    } catch {
      writeHead(response, 404, { "content-type": "text/plain" });
      response.end("not found");
      return;
    }
  }

  const extension = extname(file);
  const headers = {
    "content-type": TYPES[extension] ?? "application/octet-stream",
  };
  let payload = body;
  if (COMPRESSIBLE.has(extension)) {
    headers.vary = "Accept-Encoding";
    if (acceptsGzip(request)) {
      payload = gzipCached(file, body, mtimeMs);
      headers["content-encoding"] = "gzip";
    }
  }
  headers["content-length"] = String(payload.length);
  writeHead(response, status, headers);
  response.end(payload);
}).listen(PORT, "127.0.0.1", () => {
  console.log(`docs static server: http://127.0.0.1:${PORT}/`);
});
