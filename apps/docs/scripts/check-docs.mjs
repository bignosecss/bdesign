#!/usr/bin/env node
/**
 * Docs gate:
 *   - registry is fresh
 *   - no raw colors in docs source or CSS
 *   - every literal internal link resolves to a route the app generates
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP_DIR = join(HERE, "..");

const errors = [];

/* 1. Registry freshness ---------------------------------------------------- */
const registryCheck = spawnSync("node", [join(HERE, "gen-registry.mjs"), "--check"], {
  cwd: APP_DIR,
  encoding: "utf8",
});
if (registryCheck.status !== 0) {
  errors.push(registryCheck.stderr.trim() || "registry is stale");
}

/* 2. Raw colors ------------------------------------------------------------ */
const RAW_COLOR = /(#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\()/;
const ROOTS = ["app", "components", "lib"];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(?:tsx?|css)$/.test(name)) out.push(path);
  }
  return out;
}

const files = ROOTS.flatMap((root) =>
  existsSync(join(APP_DIR, root)) ? walk(join(APP_DIR, root)) : [],
);
for (const file of files) {
  // Generated registry data mirrors meta.json, including documented counter-examples
  // that intentionally show a raw color as the wrong thing to do.
  if (file.endsWith("lib/registry.ts")) continue;
  const source = readFileSync(file, "utf8");
  const match = source.match(RAW_COLOR);
  if (match) {
    errors.push(`${file.replace(`${APP_DIR}/`, "")}: raw color "${match[0]}" — use a token`);
  }
}

/* 3. Internal links -------------------------------------------------------- */
const registrySource = readFileSync(join(APP_DIR, "lib/registry.ts"), "utf8");
const slugs = [...registrySource.matchAll(/"slug": "([^"]+)"/g)].map((match) => match[1]);
const foundationSlugs = ["color", "typography", "spacing", "radius", "elevation", "motion"];

const routes = new Set([
  "/",
  "/docs",
  "/docs/getting-started",
  "/docs/components",
  "/docs/foundations",
  "/docs/patterns/forms",
  "/docs/patterns/feedback",
  "/docs/patterns/ai-chat",
  "/docs/resources/design-md",
  "/docs/resources/changelog",
  ...slugs.map((slug) => `/docs/components/${slug}`),
  ...foundationSlugs.map((slug) => `/docs/foundations/${slug}`),
]);

const LINK = /href="(\/[^"]*)"/g;
for (const file of files.filter((path) => path.endsWith(".tsx"))) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(LINK)) {
    const href = match[1].replace(/\/$/, "") || "/";
    if (href.startsWith("/_next") || href.startsWith("/pagefind") || href.includes(".")) continue;
    if (!routes.has(href)) {
      errors.push(`${file.replace(`${APP_DIR}/`, "")}: link "${match[1]}" has no route`);
    }
  }
}

/* Report ------------------------------------------------------------------- */
if (errors.length > 0) {
  console.error(`docs check failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `docs check passed: registry fresh, ${files.length} files free of raw colors, links resolve`,
);
