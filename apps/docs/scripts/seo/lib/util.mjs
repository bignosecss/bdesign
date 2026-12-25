import { createHash } from "node:crypto";

/** Run async work over items with a bounded number of in-flight tasks. */
export async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  const size = Math.max(1, Math.min(limit, items.length));
  const run = async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index], index);
    }
  };
  await Promise.all(Array.from({ length: size }, run));
  return results;
}

/** Hex sha256 digest of a string. */
export function sha256Hex(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

/** Filesystem-safe, stable slug for a site path. */
export function slugifyPath(path) {
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  if (trimmed === "") return "index";
  const slug = trimmed
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 96);
  return slug === "" ? "index" : slug;
}

/** UTC run id with second precision: YYYY-MM-DDTHH:MM:SSZ. */
export function formatRunId(date = new Date()) {
  return date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** UTC calendar date: YYYY-MM-DD. */
export function formatUtcDate(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

/** Make a value safe for one TSV cell. */
export function tsvCell(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/[\t\r\n]+/g, " ")
    .trim();
}

/** True for IPv4/IPv6 loopback or localhost hostnames. */
export function isLoopbackHost(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

/** Stable short unique slugs for a list of paths, resolving collisions. */
export function uniqueSlugs(paths) {
  const seen = new Map();
  const out = new Map();
  for (const path of paths) {
    const base = slugifyPath(path);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const slug = count === 0 ? base : `${base}_${count + 1}`;
    out.set(path, slug);
  }
  return out;
}
