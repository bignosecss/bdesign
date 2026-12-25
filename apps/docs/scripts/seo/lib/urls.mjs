import { readFileSync } from "node:fs";
import { sha256Hex } from "./util.mjs";

/** Normalize and validate an http(s) origin without path, query or hash. */
export function normalizeOrigin(value, label = "origin") {
  let url;
  try {
    url = new URL(String(value));
  } catch {
    throw new Error(`${label} is not a valid URL: ${value}`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`${label} must be http(s): ${value}`);
  }
  if (url.pathname !== "/" || url.search || url.hash) {
    throw new Error(`${label} must be an origin without path, query or hash: ${value}`);
  }
  return url.origin;
}

export function absoluteUrl(siteOrigin, path) {
  return `${siteOrigin}${path}`;
}

/** Map the zh mirror of an English path (or back) under a locale prefix such as /zh. */
export function mirrorPath(path, zhPrefix = "/zh") {
  if (!zhPrefix) return path;
  const prefix = zhPrefix.endsWith("/") ? zhPrefix.slice(0, -1) : zhPrefix;
  if (path === "/") return `${prefix}/`;
  if (path === `${prefix}/`) return "/";
  if (path.startsWith(`${prefix}/`)) return path.slice(prefix.length);
  return `${prefix}${path}`;
}

export function mirrorPaths(paths, zhPrefix = "/zh") {
  return paths.map((path) => mirrorPath(path, zhPrefix));
}

/** Locale expected for a path from the URL set's prefix rules. */
export function expectedLocale(path, urlSet) {
  const prefix = urlSet.zhPrefix;
  if (prefix && (path === `${prefix}/` || path.startsWith(`${prefix}/`))) return "zh-CN";
  return urlSet.defaultLocale;
}

/** Expected hreflang alternates for a URL when the set requires them. */
export function expectedHreflangs(path, urlSet, siteOrigin) {
  if (!urlSet.requireHreflang) return [];
  const zhPrefix = urlSet.zhPrefix ?? "/zh";
  const isZh = path === `${zhPrefix}/` || path.startsWith(`${zhPrefix}/`);
  const enPath = isZh ? mirrorPath(path, zhPrefix) : path;
  const zhPath = isZh ? path : mirrorPath(path, zhPrefix);
  return [
    { hreflang: "en", href: absoluteUrl(siteOrigin, enPath) },
    { hreflang: "zh-CN", href: absoluteUrl(siteOrigin, zhPath) },
    { hreflang: "x-default", href: absoluteUrl(siteOrigin, enPath) },
  ];
}

/** Stable hash of an absolute URL set: sorted URLs, one per line, trailing newline. */
export function hashUrlSet(absoluteUrls) {
  const sorted = [...absoluteUrls].map(String).sort();
  return `sha256:${sha256Hex(`${sorted.join("\n")}\n`)}`;
}

export function validateUrlSet(data) {
  const errors = [];
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { valid: false, errors: ["URL set must be a JSON object"] };
  }
  if (typeof data.name !== "string" || data.name.trim() === "") {
    errors.push("URL set needs a non-empty name");
  }
  if (typeof data.defaultLocale !== "string" || data.defaultLocale.trim() === "") {
    errors.push("URL set needs defaultLocale");
  }
  if (!Array.isArray(data.locales) || data.locales.length === 0) {
    errors.push("URL set needs a non-empty locales array");
  } else if (typeof data.defaultLocale === "string" && !data.locales.includes(data.defaultLocale)) {
    errors.push("defaultLocale must be listed in locales");
  }
  if (typeof data.requireHreflang !== "boolean") {
    errors.push("URL set needs boolean requireHreflang");
  }
  if (data.requireRobotsTxt !== undefined && typeof data.requireRobotsTxt !== "boolean") {
    errors.push("requireRobotsTxt must be boolean when present");
  }
  if (data.requireHreflang === true) {
    if (typeof data.zhPrefix !== "string" || !/^\/[a-z]{2}(?:-[A-Za-z]{2})?$/.test(data.zhPrefix)) {
      errors.push("requireHreflang URL sets need a zhPrefix like /zh");
    }
  } else if (data.zhPrefix !== null && data.zhPrefix !== undefined) {
    errors.push("non-hreflang URL sets must set zhPrefix to null");
  }
  if (!Array.isArray(data.urls) || data.urls.length === 0) {
    errors.push("URL set needs a non-empty urls array");
    return { valid: false, errors };
  }
  const seen = new Set();
  for (const path of data.urls) {
    if (typeof path !== "string") {
      errors.push(`URL must be a string: ${JSON.stringify(path)}`);
      continue;
    }
    if (!path.startsWith("/")) errors.push(`URL must start with /: ${path}`);
    if (!path.endsWith("/")) errors.push(`URL must end with /: ${path}`);
    if (/[\s?#]/.test(path)) errors.push(`URL must not contain whitespace, query or hash: ${path}`);
    if (path.includes("//") || path.includes("..")) errors.push(`URL must be normalized: ${path}`);
    if (/^[a-z][a-z0-9+.-]*:/i.test(path)) errors.push(`URL must be a path: ${path}`);
    if (seen.has(path)) errors.push(`Duplicate URL: ${path}`);
    seen.add(path);
  }
  if (data.requireHreflang === true && typeof data.zhPrefix === "string") {
    if (data.urls.length % 2 !== 0) errors.push("Bilingual URL set must contain locale pairs");
    for (const path of data.urls) {
      if (typeof path !== "string") continue;
      const mirror = mirrorPath(path, data.zhPrefix);
      if (!seen.has(mirror)) errors.push(`Missing locale mirror for ${path}: expected ${mirror}`);
    }
  }
  return { valid: errors.length === 0, errors };
}

export function loadUrlSet(filePath) {
  const data = JSON.parse(readFileSync(filePath, "utf8"));
  const validation = validateUrlSet(data);
  if (!validation.valid) {
    throw new Error(`Invalid URL set ${filePath}: ${validation.errors.join("; ")}`);
  }
  return data;
}

/**
 * Map a logical site URL (public origin) to the origin being fetched.
 * Local gate runs fetch the same static export from 127.0.0.1 while absolute
 * URLs inside the export point at the public site origin.
 */
export function toFetchUrl(urlOrPath, { siteOrigin, fetchOrigin }) {
  const absolute = new URL(urlOrPath, siteOrigin);
  if (absolute.origin === siteOrigin && fetchOrigin !== siteOrigin) {
    return `${fetchOrigin}${absolute.pathname}${absolute.search}${absolute.hash}`;
  }
  return absolute.href;
}

/** Map a URL returned by the fetched origin back to the public logical origin. */
export function toLogicalUrl(urlOrPath, { siteOrigin, fetchOrigin, base }) {
  const absolute = new URL(urlOrPath, base ?? siteOrigin);
  if (fetchOrigin !== siteOrigin && absolute.origin === fetchOrigin) {
    return `${siteOrigin}${absolute.pathname}${absolute.search}${absolute.hash}`;
  }
  return absolute.href;
}
