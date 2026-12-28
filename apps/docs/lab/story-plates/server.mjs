// Dev server for the story-plates lab. Serves the lab directory, the compiled
// token stylesheet and a tiny save endpoint that writes config JSON into
// apps/docs/lab/story-plates/saved/. Nothing in production imports this file.
//
// Run: node apps/docs/lab/story-plates/server.mjs

import { createServer } from "node:http";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../../../..");
const TOKENS_CSS = join(REPO, "packages/tokens/src/styles.css");
const SAVED = join(HERE, "saved");
const PORT = Number(process.env.PORT || 4317);
const PREFIX = "/lab/story-plates";
const MAX_BODY = 64 * 1024;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    "cache-control": "no-store",
    ...headers,
  });
  res.end(body);
}

function sendJson(res, status, value) {
  send(res, status, `${JSON.stringify(value, null, 2)}\n`, {
    "content-type": "application/json; charset=utf-8",
  });
}

function relPath(path) {
  return path.split(sep).join("/");
}

function sanitizeName(raw, fallback) {
  const cleaned = String(raw ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return cleaned || fallback;
}

async function listSaved() {
  await mkdir(SAVED, { recursive: true });
  const names = (await readdir(SAVED)).filter((name) => name.endsWith(".json"));
  const rows = [];
  for (const name of names) {
    const full = join(SAVED, name);
    try {
      const [info, text] = await Promise.all([stat(full), readFile(full, "utf8")]);
      const config = JSON.parse(text);
      rows.push({
        name: name.replace(/\.json$/, ""),
        path: relPath(full).replace(`${relPath(REPO)}/`, ""),
        mtime: info.mtimeMs,
        config,
      });
    } catch {
      /* skip unreadable or invalid files */
    }
  }
  rows.sort((a, b) => b.mtime - a.mtime);
  return rows;
}

async function handleSave(req, res) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > MAX_BODY) {
      sendJson(res, 413, { error: "config too large" });
      return;
    }
  }
  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    sendJson(res, 400, { error: "invalid JSON" });
    return;
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    sendJson(res, 400, { error: "config must be an object" });
    return;
  }
  if (!payload.knobs || typeof payload.knobs !== "object") {
    sendJson(res, 400, { error: "config needs knobs" });
    return;
  }
  const fallback = `plate-${sanitizeName(payload.mode, "mode")}-${Number(payload.seed) || 0}`;
  const name = sanitizeName(payload.name, fallback);
  const config = { ...payload, name };
  await mkdir(SAVED, { recursive: true });
  const file = join(SAVED, `${name}.json`);
  await writeFile(file, `${JSON.stringify(config, null, 2)}\n`, "utf8");
  const path = relPath(resolve(REPO, file)).replace(`${relPath(REPO)}/`, "");
  sendJson(res, 200, { ok: true, name, path });
}

async function serveFile(res, file) {
  try {
    const info = await stat(file);
    if (!info.isFile()) {
      send(res, 404, "not found");
      return;
    }
    const data = await readFile(file);
    send(res, 200, data, { "content-type": MIME[extname(file)] || "application/octet-stream" });
  } catch {
    send(res, 404, "not found");
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  const path = url.pathname;

  if (req.method === "GET" && path === "/") {
    send(res, 302, "", { location: `${PREFIX}/` });
    return;
  }
  if (req.method === "GET" && path === "/tokens.css") {
    await serveFile(res, TOKENS_CSS);
    return;
  }
  if (req.method === "GET" && path === "/api/configs") {
    try {
      sendJson(res, 200, await listSaved());
    } catch (error) {
      sendJson(res, 500, { error: String(error) });
    }
    return;
  }
  if (req.method === "POST" && path === "/api/save") {
    try {
      await handleSave(req, res);
    } catch (error) {
      sendJson(res, 500, { error: String(error) });
    }
    return;
  }
  if (req.method === "GET" && (path === PREFIX || path === `${PREFIX}/`)) {
    await serveFile(res, join(HERE, "index.html"));
    return;
  }
  if (req.method === "GET" && path.startsWith(`${PREFIX}/`)) {
    const name = decodeURIComponent(path.slice(PREFIX.length + 1));
    if (name.startsWith("saved/") || name.includes("..")) {
      send(res, 404, "not found");
      return;
    }
    const file = resolve(HERE, name);
    if (file !== HERE && !file.startsWith(`${HERE}${sep}`)) {
      send(res, 404, "not found");
      return;
    }
    await serveFile(res, file);
    return;
  }
  send(res, 404, "not found");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`story-plates lab: http://127.0.0.1:${PORT}${PREFIX}/`);
  console.log(`saved configs:    ${relPath(SAVED).replace(`${relPath(REPO)}/`, "")}/`);
});
