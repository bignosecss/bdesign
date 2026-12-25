#!/usr/bin/env node
/**
 * Serve the static export from the root for Playwright, Markdown endpoints and
 * the SEO audit, with no extra dependency.
 *
 * Reads files from out/ only; writes nothing. The 301 redirect manifest built
 * from content/en/routes.json is applied before the filesystem so legacy
 * /components|foundations|patterns|resources aliases and removed ai-chat pages
 * get a real permanent redirect in one hop. Unknown or missing paths return
 * out/404.html with status 404 (matching the production nginx vhost) so the
 * not-found page can be exercised locally.
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { buildRedirectManifest, redirectMap } from "./lib/redirects.mjs";

const ROOT = fileURLToPath(new URL("../out/", import.meta.url));
const NOT_FOUND = join(ROOT, "404.html");
const PORT = 4173;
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
  ".woff2": "font/woff2",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".conf": "text/plain; charset=utf-8",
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

  const redirectTarget = REDIRECTS.get(pathname);
  if (redirectTarget) {
    response.writeHead(301, {
      location: redirectTarget,
      "content-type": "text/plain; charset=utf-8",
    });
    response.end(`Moved Permanently: ${redirectTarget}\n`);
    return;
  }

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
  console.log(`docs static server: http://127.0.0.1:${PORT}/`);
});
