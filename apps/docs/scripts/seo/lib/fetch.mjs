import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { promisify } from "node:util";
import { isLoopbackHost } from "./util.mjs";

const execFileAsync = promisify(execFile);

export const AUDIT_UA = "SEO-Audit/1.0";
const WRITE_OUT =
  "%{http_code}\t%{time_starttransfer}\t%{size_download}\t%{url_effective}\t%{redirect_url}\t%{content_type}";
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

export async function createScratchDir() {
  return mkdtemp(join(tmpdir(), "bdesign-seo-audit-"));
}

export async function removeScratchDir(dir) {
  if (dir) await rm(dir, { recursive: true, force: true });
}

/** Parse a curl -D header dump; proxy CONNECT blocks are ignored by taking the last HTTP block. */
export function parseHeaderBlocks(raw) {
  const blocks = String(raw ?? "")
    .split(/\r?\n\r?\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  let chosen = null;
  for (const block of blocks) {
    if (/^HTTP\/\d/i.test(block)) chosen = block;
  }
  const headers = {};
  if (!chosen) return headers;
  for (const line of chosen.split(/\r?\n/).slice(1)) {
    const colon = line.indexOf(":");
    if (colon <= 0) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (!key) continue;
    headers[key] = key in headers ? `${headers[key]}, ${value}` : value;
  }
  return headers;
}

export function parseCurlWriteOut(stdout) {
  const line = String(stdout ?? "").trimEnd();
  if (!line)
    return {
      status: null,
      ttfbMs: null,
      bytes: null,
      effectiveUrl: null,
      redirectUrl: null,
      contentType: null,
    };
  const parts = line.split("\t");
  const code = Number.parseInt(parts[0] ?? "", 10);
  const ttfb = Number.parseFloat(parts[1] ?? "");
  const bytes = Number.parseInt(parts[2] ?? "", 10);
  return {
    status: Number.isInteger(code) && code > 0 ? code : null,
    ttfbMs: Number.isFinite(ttfb) ? Math.round(ttfb * 1000) : null,
    bytes: Number.isFinite(bytes) ? bytes : null,
    effectiveUrl: parts[3] || null,
    redirectUrl: parts[4] || null,
    contentType: parts[5] || null,
  };
}

async function runCurl(args) {
  try {
    const result = await execFileAsync("curl", args, {
      encoding: "utf8",
      maxBuffer: 10 * 1024 * 1024,
      timeout: 60000,
    });
    return { stdout: result.stdout ?? "", stderr: result.stderr ?? "", code: 0 };
  } catch (error) {
    return {
      stdout: typeof error.stdout === "string" ? error.stdout : "",
      stderr: typeof error.stderr === "string" ? error.stderr : "",
      code: typeof error.code === "number" ? error.code : 1,
      message: error.message,
    };
  }
}

function loopbackArgs(url) {
  try {
    return isLoopbackHost(new URL(url).hostname) ? ["--noproxy", "*"] : [];
  } catch {
    return [];
  }
}

async function readTextFile(path) {
  try {
    return await readFile(path, "utf8");
  } catch {
    return "";
  }
}

/**
 * Fetch one raw HTTP response with curl: no cookies, no JavaScript, redirects not
 * followed. Network failures are retried, then reported as status null.
 */
export async function fetchRaw(
  url,
  { userAgent = AUDIT_UA, scratch, timeoutSeconds = 30, retries = 2, discardBody = false } = {},
) {
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const headerFile = join(scratch, `${randomUUID()}.headers`);
    const bodyFile = discardBody ? null : join(scratch, `${randomUUID()}.body`);
    const args = [
      "-sS",
      "--compressed",
      "--max-time",
      String(timeoutSeconds),
      "--connect-timeout",
      "10",
      "-A",
      userAgent,
      "-D",
      headerFile,
      "-o",
      bodyFile ?? "/dev/null",
      "-w",
      WRITE_OUT,
      ...loopbackArgs(url),
      url,
    ];
    const result = await runCurl(args);
    const rawHeaders = await readTextFile(headerFile);
    const body = bodyFile ? await readTextFile(bodyFile) : "";
    await rm(headerFile, { force: true });
    if (bodyFile) await rm(bodyFile, { force: true });
    const parsed = parseCurlWriteOut(result.stdout);
    const headers = parseHeaderBlocks(rawHeaders);
    if (result.code === 0 && parsed.status !== null) {
      return {
        ok: true,
        url: parsed.effectiveUrl ?? url,
        status: parsed.status,
        headers,
        body,
        ttfbMs: parsed.ttfbMs,
        bytes: parsed.bytes,
        contentType: parsed.contentType ?? headers["content-type"] ?? null,
        location: headers.location ?? null,
        error: null,
      };
    }
    lastError =
      result.stderr.trim() ||
      result.message ||
      (parsed.status === null
        ? `curl exit ${result.code}: no HTTP status`
        : `curl exit ${result.code}`);
    if (attempt < retries) await sleep(300 * (attempt + 1));
  }
  return {
    ok: false,
    url,
    status: null,
    headers: {},
    body: "",
    ttfbMs: null,
    bytes: null,
    contentType: null,
    location: null,
    error: lastError,
  };
}

/** Fetch just the response status/headers (body discarded), without following redirects. */
export async function fetchStatus(url, options = {}) {
  const response = await fetchRaw(url, { ...options, discardBody: true });
  if (!response.ok) {
    return {
      ok: false,
      status: null,
      headers: {},
      ttfbMs: null,
      bytes: null,
      error: response.error,
    };
  }
  return {
    ok: true,
    status: response.status,
    headers: response.headers,
    ttfbMs: response.ttfbMs,
    bytes: response.bytes,
    contentType: response.contentType,
    location: response.location,
    error: null,
  };
}

/** Follow redirects explicitly, recording every hop and the final response. */
export async function walkUrl(
  url,
  { userAgent = AUDIT_UA, scratch, maxHops = 6, timeoutSeconds = 30, retries = 2 } = {},
) {
  const chain = [];
  let current = url;
  for (;;) {
    const response = await fetchRaw(current, { userAgent, scratch, timeoutSeconds, retries });
    if (!response.ok) {
      return {
        ok: false,
        error: response.error,
        chain,
        finalUrl: current,
        finalStatus: null,
        finalHeaders: {},
        finalBody: "",
        ttfbMs: null,
        bytes: null,
        contentType: null,
        truncated: false,
      };
    }
    const location = response.location;
    const isRedirect =
      REDIRECT_STATUSES.has(response.status) && typeof location === "string" && location !== "";
    if (!isRedirect) {
      return {
        ok: true,
        error: null,
        chain,
        finalUrl: current,
        finalStatus: response.status,
        finalHeaders: response.headers,
        finalBody: response.body,
        ttfbMs: response.ttfbMs,
        bytes: response.bytes,
        contentType: response.contentType,
        truncated: false,
      };
    }
    let nextUrl = null;
    try {
      nextUrl = new URL(location, current).href;
    } catch {
      nextUrl = null;
    }
    if (!nextUrl || chain.length >= maxHops) {
      return {
        ok: true,
        error: null,
        chain,
        finalUrl: current,
        finalStatus: response.status,
        finalHeaders: response.headers,
        finalBody: response.body,
        ttfbMs: response.ttfbMs,
        bytes: response.bytes,
        contentType: response.contentType,
        truncated: true,
      };
    }
    chain.push({ url: current, status: response.status, location: nextUrl });
    current = nextUrl;
  }
}

export async function getCurlVersion() {
  const result = await runCurl(["--version"]);
  const first = result.stdout.split(/\r?\n/)[0] ?? "";
  const match = first.match(/^curl\s+(\S+)/);
  return match ? match[1] : null;
}

export function parseCurlVersion(output) {
  const match = String(output ?? "")
    .split(/\r?\n/)[0]
    .match(/^curl\s+(\S+)/);
  return match ? match[1] : null;
}
