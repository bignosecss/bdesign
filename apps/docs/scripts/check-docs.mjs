#!/usr/bin/env node
/**
 * Docs gate:
 *   - the generated registry, demo maps and pattern locale files are fresh
 *   - the shadcn registry passes official schema, graph, dependency, and style validation
 *   - no raw colors in docs CSS (TS/TSX raw colors are enforced by the ESLint bdesign/no-raw-color
 *     rule through `pnpm lint`); brand SVGs under app/ may use hexes only when every hex is a
 *     current value in tokens.json, so a palette change without a favicon update fails
 *   - the site wordmark and the light/dark brand SVGs share one geometric b mark, and app/icon.svg
 *     keeps its stem-and-bowl geometry, so the header logo cannot drift from the favicon
 *   - the removed `bd-breakout` utility never returns to docs source or CSS; every docs section
 *     stays in the single reading column
 *   - the legacy `max-w-[42rem]` prose cap never returns; prose uses the language-aware
 *     `bd-measure-prose` class backed by spacing.measure-prose / measure-prose-cjk
 *   - lib/nav.ts conversationPaths matches every category "Conversation" component slug in
 *     lib/registry.ts in both directions
 *   - the app route tree (route groups removed) yields 95 English + 95 Chinese routes with
 *     locale parity; every route has routes.json metadata in both locales; every literal internal
 *     link, navigation table entry and README site URL resolves to one of the 190 routes, with
 *     README.md pointing at English default URLs and README.zh-CN.md at /zh/ URLs
 *   - the bilingual AI pattern manifest has identical structure, every element is a Conversation
 *     component, all 34 Conversation components are covered, and related and whenNotToUse links
 *     resolve to real routes
 *   - every page under app/(en)/docs/resources is listed in lib/nav.ts resources, has a /zh
 *     mirror and every resources entry has a page
 *   - content/{en,zh-CN}/changelog.json lists CHANGELOG.md versions in order with matching
 *     release metadata across locales, valid dates and resolvable internal links
 *   - every `pnpm <name>` command in the docs/verification.md Command table exists in root
 *     package.json scripts, the T0–T3 verify commands are listed, and AGENTS.md links
 *     docs/verification.md without duplicating the table
 *   - each locale's getting-started quick start has its before, channel note, two path
 *     steps with installed commands, optional setup and next-steps cards, and next steps link
 *     the component catalog, CLI registry, foundations and DESIGN.md spec
 *   - Pagefind scope markers stay on the docs shell and chrome and out of the home route groups
 *   - the search panel keeps its APG combobox/listbox contract, loads Pagefind through the
 *     runtime module (never the legacy PagefindUI), and the postbuild step excludes UI noise
 *   - the tracked nginx redirect snippet matches the generated 301 manifest and covers every
 *     legacy alias, removed ai-chat case and renamed component case from seo/redirects.json
 *   - the tracked nginx security headers snippet matches scripts/lib/security-headers.mjs and
 *     keeps same-origin framing allowed for the template preview iframe (no DENY)
 *
 * Reads the repository; writes nothing. Fails on any stale generated file, raw color, removed
 * utility, broken link or README site URL, locale parity or route metadata gap, resource page
 * mismatch, missing root command, misplaced Pagefind marker or stale redirect config.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { RAW_COLOR } from "../../../tools/eslint-plugin-bdesign/lib/color.mjs";
import { findLegacyNamespace } from "../../../tools/eslint-plugin-bdesign/lib/api-shape.mjs";
import {
  buildRedirectManifest,
  renderNginxConf,
  validateRedirectFixtureCoverage,
  validateRedirectManifest,
} from "./lib/redirects.mjs";
import {
  SECURITY_HEADERS,
  allowsSameOriginFraming,
  renderNginxHeadersConf,
} from "./lib/security-headers.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP_DIR = join(HERE, "..");
const REPO_DIR = join(APP_DIR, "../..");

const errors = [];
const rel = (file) => relative(APP_DIR, file).split(sep).join("/");

function reportLegacyNamespace(label, text) {
  const seen = new Set();
  for (const finding of findLegacyNamespace(text)) {
    if (seen.has(finding.token)) continue;
    seen.add(finding.token);
    const fix = finding.replacement
      ? `use the flat named export "${finding.replacement}"`
      : "use a flat named export (root Name or NamePart)";
    errors.push(
      `${label}:${finding.line}: legacy namespace API "${finding.token}" — ${fix} instead (DECISIONS D48)`,
    );
  }
}

/* 1. Registry / generated locale freshness -------------------------------- */
const registryCheck = spawnSync("node", [join(HERE, "gen-registry.mjs"), "--check"], {
  cwd: APP_DIR,
  encoding: "utf8",
});
if (registryCheck.status !== 0) {
  errors.push(registryCheck.stderr.trim() || "registry is stale");
}

const shadcnRegistryCheck = spawnSync("node", [join(HERE, "gen-shadcn-registry.mjs"), "--check"], {
  cwd: APP_DIR,
  encoding: "utf8",
});
if (shadcnRegistryCheck.status !== 0) {
  errors.push(shadcnRegistryCheck.stderr.trim() || "shadcn registry check failed");
}

/* 2. Raw colors ------------------------------------------------------------ */
const ROOTS = ["app", "components", "lib"];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

const files = ROOTS.flatMap((root) =>
  existsSync(join(APP_DIR, root)) ? walk(join(APP_DIR, root)) : [],
);
// TS/TSX raw colors are enforced by the ESLint bdesign/no-raw-color rule (`pnpm lint`), which
// also skips the generated registry that mirrors documented meta.json counter-examples.
for (const file of files.filter((path) => path.endsWith(".css"))) {
  const source = readFileSync(file, "utf8");
  const match = source.match(RAW_COLOR);
  if (match) {
    errors.push(`${rel(file)}: raw color "${match[0]}" — use a token`);
  }
}

/* 2b. Single reading column and prose measure ------------------------------ */
for (const file of files.filter((path) => /\.(?:tsx?|css)$/.test(path))) {
  const source = readFileSync(file, "utf8");
  if (source.includes("bd-breakout")) {
    errors.push(
      `${rel(file)}: bd-breakout is removed — docs sections stay in the single 48rem reading column`,
    );
  }
  if (source.includes("max-w-[42rem]")) {
    errors.push(
      `${rel(file)}: max-w-[42rem] is a legacy prose cap — use bd-measure-prose (spacing.measure-prose / measure-prose-cjk)`,
    );
  }
}

const TOKENS_PATH = join(APP_DIR, "../../packages/tokens/src/tokens.json");
const tokenHexes = new Set();
if (existsSync(TOKENS_PATH)) {
  const tokens = JSON.parse(readFileSync(TOKENS_PATH, "utf8"));
  for (const mode of ["light", "dark"]) {
    for (const entry of Object.values(tokens.colors?.[mode] ?? {})) {
      if (typeof entry?.hex === "string") tokenHexes.add(entry.hex.toLowerCase());
    }
  }
  for (const entry of Object.values(tokens.colors?.palette ?? {})) {
    if (typeof entry?.hex === "string") tokenHexes.add(entry.hex.toLowerCase());
  }
}
const brandDir = join(REPO_DIR, "docs/brand");
const brandSvgs = existsSync(brandDir)
  ? walk(brandDir).filter((path) => path.endsWith(".svg"))
  : [];
for (const file of [...files.filter((path) => path.endsWith(".svg")), ...brandSvgs]) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    if (!tokenHexes.has(match[0].toLowerCase())) {
      errors.push(
        `${rel(file)}: raw color "${match[0]}" is not a current token value — regenerate the brand asset from tokens.json`,
      );
    }
  }
}

/* 2c. Brand mark consistency ------------------------------------------------ */
const MARK_GEOMETRY_ATTRS = new Set([
  "x",
  "y",
  "width",
  "height",
  "rx",
  "cx",
  "cy",
  "r",
  "stroke-width",
]);

function parseMarkShapes(source) {
  return [...source.matchAll(/<(rect|circle)\b([^>]*?)\/?>/g)].map((match) => {
    const attrs = {};
    for (const attr of match[2].matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) {
      const name = attr[1] === "strokeWidth" ? "stroke-width" : attr[1];
      if (MARK_GEOMETRY_ATTRS.has(name)) attrs[name] = attr[2];
    }
    return { tag: match[1], attrs };
  });
}

function markGeometry(source) {
  return JSON.stringify({
    viewBox: (source.match(/\bviewBox="([^"]*)"/)?.[1] ?? "").replace(/\s+/g, " ").trim(),
    shapes: parseMarkShapes(source),
  });
}

const markLightPath = join(brandDir, "mark-light.svg");
const markDarkPath = join(brandDir, "mark-dark.svg");
const wordmarkPath = join(APP_DIR, "components/wordmark.tsx");
const iconPath = join(APP_DIR, "app/icon.svg");

if (!existsSync(markLightPath)) {
  errors.push("docs/brand/mark-light.svg is missing — the brand mark has no canonical geometry");
} else {
  const canonicalMark = markGeometry(readFileSync(markLightPath, "utf8"));
  if (!existsSync(markDarkPath)) {
    errors.push("docs/brand/mark-dark.svg is missing — expected the dark brand mark");
  } else if (markGeometry(readFileSync(markDarkPath, "utf8")) !== canonicalMark) {
    errors.push(
      "docs/brand/mark-dark.svg: geometry differs from docs/brand/mark-light.svg — keep one brand mark shape and change only colors",
    );
  }
  if (!existsSync(wordmarkPath)) {
    errors.push("components/wordmark.tsx is missing");
  } else {
    const wordmarkSource = readFileSync(wordmarkPath, "utf8");
    const markBody = wordmarkSource.match(/export function WordmarkMark\b[\s\S]*?\n}\n/)?.[0] ?? "";
    if (markBody === "") {
      errors.push("components/wordmark.tsx: could not find the WordmarkMark component");
    } else if (markGeometry(markBody) !== canonicalMark) {
      errors.push(
        "components/wordmark.tsx: WordmarkMark geometry differs from docs/brand/mark-light.svg — use the geometric b mark, not a text glyph",
      );
    }
  }
}

if (!existsSync(iconPath)) {
  errors.push("app/icon.svg is missing — the favicon is part of the brand mark");
} else {
  const iconSource = readFileSync(iconPath, "utf8");
  const iconViewBox = (iconSource.match(/\bviewBox="([^"]*)"/)?.[1] ?? "").trim();
  const iconShapes = parseMarkShapes(iconSource);
  const matches = ({ tag, attrs }, expected) =>
    tag === expected.tag &&
    Object.entries(expected.attrs).every(([name, value]) => attrs[name] === value);
  const hasTile = iconShapes.some((shape) =>
    matches(shape, { tag: "rect", attrs: { width: "32", height: "32", rx: "7" } }),
  );
  const hasStem = iconShapes.some((shape) =>
    matches(shape, {
      tag: "rect",
      attrs: { x: "7", y: "5", width: "5", height: "22", rx: "2.5" },
    }),
  );
  const hasBowl = iconShapes.some((shape) =>
    matches(shape, {
      tag: "circle",
      attrs: { cx: "18.5", cy: "18.5", r: "6", "stroke-width": "4.5" },
    }),
  );
  if (iconViewBox !== "0 0 32 32" || !hasTile || !hasStem || !hasBowl) {
    errors.push(
      "app/icon.svg: favicon geometry drifted from the geometric b mark — update the wordmark, brand SVGs and this rule together if the mark changes",
    );
  }
}

/* 3. Routes derived from the app tree -------------------------------------- */
const navSource = readFileSync(join(APP_DIR, "lib/nav.ts"), "utf8");
const registrySource = readFileSync(join(APP_DIR, "lib/registry.ts"), "utf8");

const foundationsBlock =
  navSource.match(/export const foundations = \[([\s\S]*?)\] as const;/)?.[1] ?? "";
const foundationSlugs = [...foundationsBlock.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
if (foundationSlugs.length === 0) {
  errors.push("could not read foundation slugs from lib/nav.ts");
}

const componentSlugs = [...registrySource.matchAll(/"slug": "([^"]+)"/g)].map((m) => m[1]);
if (componentSlugs.length === 0) {
  errors.push("could not read component slugs from lib/registry.ts");
}

const registryStart = "export const registry: RegistryEntry[] = ";
const registryEnd = "\n\nexport const categories:";
const registryStartIndex = registrySource.indexOf(registryStart);
const registryEndIndex = registrySource.indexOf(registryEnd, registryStartIndex);
let registryEntries = [];
if (registryStartIndex === -1 || registryEndIndex === -1) {
  errors.push("could not parse registry entries from lib/registry.ts");
} else {
  try {
    const raw = registrySource
      .slice(registryStartIndex + registryStart.length, registryEndIndex)
      .trim()
      .replace(/;$/, "");
    registryEntries = JSON.parse(raw);
  } catch (error) {
    errors.push(`could not parse registry entries from lib/registry.ts (${error.message})`);
  }
}
/* 1b. Flat component export contract in docs content and generated output (DECISIONS D48) */
for (const entry of registryEntries) {
  reportLegacyNamespace(
    `lib/registry.ts (${entry.name})`,
    JSON.stringify({ meta: entry.meta, demos: entry.demos }),
  );
}
const legacyGeneratedFiles = [
  "lib/demo-map.ts",
  "lib/demo-map.en.ts",
  "lib/pattern-registry.ts",
  "lib/pattern-demo-map.ts",
  "content/generated/demo-code-en.ts",
  "content/generated/pattern-registry-en.ts",
];
for (const relFile of legacyGeneratedFiles) {
  const full = join(APP_DIR, relFile);
  if (existsSync(full)) reportLegacyNamespace(relFile, readFileSync(full, "utf8"));
}
for (const locale of ["en", "zh-CN"]) {
  const contentDir = join(APP_DIR, "content", locale);
  if (!existsSync(contentDir)) continue;
  for (const file of walk(contentDir)) {
    if (!file.endsWith(".json")) continue;
    const relFile = rel(file);
    if (relFile.endsWith("/changelog.json")) continue; // historical release notes
    reportLegacyNamespace(relFile, readFileSync(file, "utf8"));
  }
}

const conversationSlugs = registryEntries
  .filter((entry) => entry.category === "Conversation")
  .map((entry) => entry.slug);

const conversationBlock = navSource.match(/const conversationPaths = \[([\s\S]*?)\];/)?.[1] ?? "";
const conversationPathSlugs = [...conversationBlock.matchAll(/"\/docs\/components\/([^"]+)"/g)].map(
  (match) => match[1],
);
if (conversationPathSlugs.length === 0) {
  errors.push("could not read conversationPaths from lib/nav.ts");
}
const navConversation = new Set(conversationPathSlugs);
const registryConversation = new Set(conversationSlugs);
for (const slug of registryConversation) {
  if (!navConversation.has(slug)) {
    errors.push(
      `lib/nav.ts conversationPaths is missing Conversation component "${slug}" from lib/registry.ts`,
    );
  }
}
for (const slug of navConversation) {
  if (!registryConversation.has(slug)) {
    errors.push(
      `lib/nav.ts conversationPaths lists "${slug}" which is not a category "Conversation" component in lib/registry.ts`,
    );
  }
}

const APP_ROUTES_DIR = join(APP_DIR, "app");
const pageFiles = existsSync(APP_ROUTES_DIR)
  ? walk(APP_ROUTES_DIR).filter((file) => file.endsWith(`${sep}page.tsx`))
  : [];

function routeTemplate(file) {
  const segments = relative(APP_ROUTES_DIR, file)
    .split(sep)
    .join("/")
    .replace(/\/?page\.tsx$/, "")
    .split("/")
    .filter(Boolean)
    .filter((segment) => !/^\(.+\)$/.test(segment));
  return segments.length === 0 ? "/" : `/${segments.join("/")}`;
}

const DYNAMIC_ROUTES = new Map([
  ["/docs/components/[slug]", componentSlugs],
  ["/docs/foundations/[slug]", foundationSlugs],
  ["/zh/docs/components/[slug]", componentSlugs],
  ["/zh/docs/foundations/[slug]", foundationSlugs],
]);
const seenTemplates = new Set(pageFiles.map(routeTemplate));
const routes = new Set();

for (const file of pageFiles) {
  const template = routeTemplate(file);
  if (DYNAMIC_ROUTES.has(template)) {
    for (const value of DYNAMIC_ROUTES.get(template)) {
      routes.add(template.replace("[slug]", value));
    }
    continue;
  }
  if (/\[[^\]]+\]/.test(template)) {
    errors.push(`${rel(file)}: dynamic route ${template} is not expanded by check-docs.mjs`);
    continue;
  }
  routes.add(template);
}

for (const template of DYNAMIC_ROUTES.keys()) {
  if (!seenTemplates.has(template)) {
    errors.push(`missing dynamic page for ${template}: expected app${template}/page.tsx`);
  }
}
if (!routes.has("/") || !routes.has("/docs")) {
  errors.push("derived route set is missing / or /docs — the app directory changed unexpectedly");
}
if (routes.size !== 190) {
  errors.push(`derived ${routes.size} routes; expected 190 (95 en + 95 zh)`);
}
let enRouteCount = 0;
let zhRouteCount = 0;
for (const route of routes) {
  if (route === "/zh" || route.startsWith("/zh/")) zhRouteCount += 1;
  else enRouteCount += 1;
  const mirror =
    route === "/"
      ? "/zh"
      : route.startsWith("/zh")
        ? route.replace(/^\/zh/, "") || "/"
        : `/zh${route}`;
  if (!routes.has(mirror)) errors.push(`locale parity: missing ${mirror} mirror for ${route}`);
}
if (enRouteCount !== 95 || zhRouteCount !== 95) {
  errors.push(`locale parity: ${enRouteCount} en / ${zhRouteCount} zh routes; expected 95 / 95`);
}

const routesJson = JSON.parse(readFileSync(join(APP_DIR, "content/en/routes.json"), "utf8")).routes;
const zhRoutesJson = JSON.parse(
  readFileSync(join(APP_DIR, "content/zh-CN/routes.json"), "utf8"),
).routes;
const logicalRoutes = Object.keys(routesJson);
if (logicalRoutes.length !== 95) {
  errors.push(`content/en/routes.json has ${logicalRoutes.length} routes; expected 95`);
}
for (const logical of logicalRoutes) {
  const mirror = logical === "/" ? "/zh" : `/zh${logical}`;
  if (!routes.has(logical)) errors.push(`content routes entry ${logical} has no app route`);
  if (!routes.has(mirror)) errors.push(`content routes entry ${logical} has no /zh mirror route`);
}
for (const route of routes) {
  const logical = route === "/zh" ? "/" : route.startsWith("/zh/") ? route.slice(3) : route;
  if (!logicalRoutes.includes(logical)) {
    errors.push(`app route ${route} has no content routes.json metadata`);
  }
}

/* 4. Internal links -------------------------------------------------------- */
function normalizeHref(rawHref) {
  const withoutHash = rawHref.split("#")[0].split("?")[0];
  return withoutHash.replace(/\/$/, "") || "/";
}

const ASSET_EXTENSION =
  /\.(?:avif|css|gif|ico|jpe?g|js|json|mp4|png|svg|txt|vtt|webm|webp|woff2?|xml)$/i;

function checkLink(rawHref, file, kind) {
  if (!rawHref.startsWith("/")) return;
  const withoutHash = rawHref.split("#")[0].split("?")[0];
  if (rawHref.startsWith("/_next") || rawHref.startsWith("/pagefind")) return;
  if (ASSET_EXTENSION.test(withoutHash)) return;
  const normalized = normalizeHref(rawHref);
  if (!routes.has(normalized)) {
    errors.push(`${rel(file)}: ${kind} "${rawHref}" has no route`);
  }
}

const NAV_CONSTS = new Map(
  [...navSource.matchAll(/export const (\w+)\s*=\s*"([^"]*)"/g)].map((match) => [
    match[1],
    match[2],
  ]),
);

const NAV_FILE = join(APP_DIR, "lib/nav.ts");
for (const [name, value] of NAV_CONSTS) {
  if (name === "zhPrefix") continue;
  if (value.startsWith("/")) checkLink(value, NAV_FILE, "constant");
}

function resolveTemplateStart(rawHref) {
  let resolved = rawHref;
  for (let pass = 0; pass < 3; pass += 1) {
    const next = resolved.replace(/^\$\{(\w+)\}/, (whole, name) => NAV_CONSTS.get(name) ?? whole);
    if (next === resolved) break;
    resolved = next;
  }
  return resolved;
}

function checkTemplateHref(rawHref, file) {
  const resolved = resolveTemplateStart(rawHref);
  if (resolved.startsWith("${")) {
    errors.push(`${rel(file)}: dynamic link "${rawHref}" starts with an unknown interpolation`);
    return;
  }
  if (!resolved.startsWith("/")) return;
  const interpolation = resolved.indexOf("${");
  if (interpolation === -1) {
    checkLink(resolved, file, "link");
    return;
  }
  const prefix = resolved.slice(0, interpolation);
  if (prefix && ![...routes].some((route) => route.startsWith(prefix))) {
    errors.push(`${rel(file)}: dynamic link prefix "${prefix}" matches no route`);
  }
}

for (const file of files.filter((path) => path.endsWith(".tsx"))) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/href="(\/[^"]*)"/g)) checkLink(match[1], file, "link");
  for (const match of source.matchAll(/href='(\/[^']*)'/g)) checkLink(match[1], file, "link");
  for (const match of source.matchAll(/href=\{`([^`]*)`\}/g)) checkTemplateHref(match[1], file);
}

for (const navFile of ["lib/nav.ts", "lib/docs-nav.ts"]) {
  const file = join(APP_DIR, navFile);
  if (!existsSync(file)) continue;
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/(?:href|url):\s*"(\/[^"]*)"/g)) {
    checkLink(match[1], file, "route");
  }
  for (const match of source.matchAll(/(?:href|url):\s*`([^`]*)`/g)) {
    checkTemplateHref(match[1], file);
  }
}

/* Route literals and templates returned from helpers (for example tokenHref, buildWithHref)
   are not href props. */
for (const file of files.filter((path) => /\.tsx?$/.test(path))) {
  if (file.endsWith("lib/registry.ts") || file.endsWith("lib/pattern-registry.ts")) continue;
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/"(\/docs[^"]*)"/g)) {
    const normalized = normalizeHref(match[1]);
    const isRoute = routes.has(normalized);
    const isPrefix = [...routes].some((route) => route.startsWith(`${normalized}/`));
    if (!isRoute && !isPrefix) {
      errors.push(`${rel(file)}: route string "${match[1]}" has no route`);
    }
  }
  for (const match of source.matchAll(/"(\/zh\/[^"]*)"/g)) {
    const normalized = normalizeHref(match[1]);
    if (!routes.has(normalized)) {
      errors.push(`${rel(file)}: route string "${match[1]}" has no /zh route`);
    }
  }
  for (const match of source.matchAll(/`([^`]*\/docs[^`]*)`/g)) {
    if (match[1].includes("${")) checkTemplateHref(match[1], file);
  }
}

/* 4a. Changelog revision ledger ------------------------------------------- */
const CHANGELOG_SOURCE = join(REPO_DIR, "CHANGELOG.md");
const changelogVersions = existsSync(CHANGELOG_SOURCE)
  ? [...readFileSync(CHANGELOG_SOURCE, "utf8").matchAll(/^## (\d+\.\d+\.\d+)\s*$/gm)].map(
      (match) => match[1],
    )
  : [];
if (changelogVersions.length === 0) {
  errors.push("CHANGELOG.md has no version headings");
}

const changelogLocales = ["en", "zh-CN"].map((locale) => {
  const file = join(APP_DIR, "content", locale, "changelog.json");
  try {
    return { locale, file, data: JSON.parse(readFileSync(file, "utf8")) };
  } catch (error) {
    errors.push(`content/${locale}/changelog.json is missing or invalid (${error.message})`);
    return null;
  }
});

function changelogTextFields(release) {
  return [
    release.lead,
    ...(release.migration ?? []),
    ...(release.groups ?? []).flatMap((group) => (group.items ?? []).map((item) => item.body)),
  ].filter((text) => typeof text === "string");
}

function changelogEntryHrefs(release) {
  return (release.groups ?? []).flatMap((group) =>
    (group.items ?? []).map((item) => item.href ?? null),
  );
}

for (const entry of changelogLocales) {
  if (!entry) continue;
  const { locale, file, data } = entry;
  const releases = Array.isArray(data.releases) ? data.releases : [];
  const versions = releases.map((release) => release?.version);
  if (JSON.stringify(versions) !== JSON.stringify(changelogVersions)) {
    errors.push(
      `content/${locale}/changelog.json releases must match CHANGELOG.md versions in order (${changelogVersions.join(", ")})`,
    );
  }
  for (const key of ["latest", "migration", "upgrade", "newTabSuffix"]) {
    if (typeof data.labels?.[key] !== "string" || data.labels[key].trim() === "") {
      errors.push(`content/${locale}/changelog.json labels.${key} is missing`);
    }
  }
  const seen = new Set();
  for (const release of releases) {
    if (!release || typeof release !== "object") continue;
    const version = release.version ?? "(unknown)";
    if (typeof release.version === "string") {
      if (seen.has(release.version)) {
        errors.push(`content/${locale}/changelog.json has duplicate version ${release.version}`);
      }
      seen.add(release.version);
    }
    for (const field of ["version", "date", "title", "lead"]) {
      if (typeof release[field] !== "string" || release[field].trim() === "") {
        errors.push(`content/${locale}/changelog.json ${version}: ${field} is required`);
      }
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(release.date ?? "")) {
      errors.push(`content/${locale}/changelog.json ${version}: date must be YYYY-MM-DD`);
    }
    if (!Array.isArray(release.groups) || release.groups.length === 0) {
      errors.push(
        `content/${locale}/changelog.json ${version}: at least one change group is required`,
      );
    }
    if (!release.source?.href || !/^https:\/\//.test(release.source.href)) {
      errors.push(`content/${locale}/changelog.json ${version}: source.href must be an https URL`);
    }
    if (release.compare && !/^https:\/\//.test(release.compare.href ?? "")) {
      errors.push(`content/${locale}/changelog.json ${version}: compare.href must be an https URL`);
    }
    const hrefs = [
      ...(release.groups ?? []).flatMap((group) => (group.items ?? []).map((item) => item.href)),
    ].filter((href) => typeof href === "string");
    for (const href of hrefs) {
      if (href.startsWith("/")) checkLink(href, file, `changelog ${version}`);
    }
    for (const text of changelogTextFields(release)) {
      for (const match of text.matchAll(/\]\(([^)]+)\)/g)) {
        if (match[1].startsWith("/")) checkLink(match[1], file, `changelog ${version}`);
      }
    }
  }
}

const [enChangelog, zhChangelog] = changelogLocales;
if (enChangelog && zhChangelog) {
  const enReleases = enChangelog.data.releases ?? [];
  const zhReleases = zhChangelog.data.releases ?? [];
  for (let index = 0; index < Math.min(enReleases.length, zhReleases.length); index += 1) {
    const en = enReleases[index] ?? {};
    const zh = zhReleases[index] ?? {};
    const version = en.version ?? `index ${index}`;
    for (const [field, enValue, zhValue] of [
      ["version", en.version, zh.version],
      ["date", en.date, zh.date],
      ["source.href", en.source?.href, zh.source?.href],
      ["compare.href", en.compare?.href ?? null, zh.compare?.href ?? null],
      [
        "entry hrefs",
        JSON.stringify(changelogEntryHrefs(en)),
        JSON.stringify(changelogEntryHrefs(zh)),
      ],
    ]) {
      if (enValue !== zhValue) {
        errors.push(`changelog ${version}: ${field} differs between en and zh-CN`);
      }
    }
  }
}

/* 4b. Resources navigation completeness ------------------------------------ */
const RESOURCES_DIR = join(APP_DIR, "app/(en)/docs/resources");
const resourcePageFiles = existsSync(RESOURCES_DIR)
  ? walk(RESOURCES_DIR).filter((file) => basename(file) === "page.tsx")
  : [];
const resourceRouteFor = (file) => {
  const segments = relative(RESOURCES_DIR, dirname(file)).split(sep).filter(Boolean);
  return segments.length === 0 ? "/docs/resources" : `/docs/resources/${segments.join("/")}`;
};
const resourceRoutesByPage = new Map(
  resourcePageFiles
    .map((file) => [resourceRouteFor(file), file])
    .sort((a, b) => a[0].localeCompare(b[0])),
);
const resourcesBlock = navSource.match(/export const resources = \[([\s\S]*?)\] as const;/)?.[1];
if (resourcesBlock === undefined) {
  errors.push("could not parse resources from lib/nav.ts");
} else {
  const navResources = [...resourcesBlock.matchAll(/href:\s*"(\/docs\/resources[^"]*)"/g)].map(
    (match) => match[1],
  );
  if (navResources.length === 0) {
    errors.push("lib/nav.ts resources lists no entries");
  }
  const seenResourceHrefs = new Set();
  for (const href of navResources) {
    if (seenResourceHrefs.has(href)) {
      errors.push(`lib/nav.ts resources lists "${href}" more than once`);
    }
    seenResourceHrefs.add(href);
    if (!resourceRoutesByPage.has(href)) {
      errors.push(
        `lib/nav.ts resources entry "${href}" has no page under app/(en)/docs/resources/`,
      );
    }
    if (!routes.has(`/zh${href}`)) {
      errors.push(`lib/nav.ts resources entry "${href}" has no /zh mirror page`);
    }
  }
  for (const [route, file] of resourceRoutesByPage) {
    if (!seenResourceHrefs.has(route)) {
      errors.push(
        `${rel(file)}: resources page route "${route}" is missing from lib/nav.ts resources`,
      );
    }
  }
}

/* 4c. docs/verification.md Command table + AGENTS.md routing --------------- */
const rootPackagePath = join(REPO_DIR, "package.json");
const rootScripts = new Set();
if (!existsSync(rootPackagePath)) {
  errors.push("root package.json is missing");
} else {
  try {
    const rootPackage = JSON.parse(readFileSync(rootPackagePath, "utf8"));
    for (const name of Object.keys(rootPackage.scripts ?? {})) rootScripts.add(name);
  } catch (error) {
    errors.push(`could not parse root package.json (${error.message})`);
  }
}

const verificationFile = join(REPO_DIR, "docs/verification.md");
const verificationCommands = new Set();
if (!existsSync(verificationFile)) {
  errors.push("docs/verification.md is missing — it owns the canonical command table");
} else {
  const verificationSource = readFileSync(verificationFile, "utf8");
  const commandsHeading = verificationSource.match(/^## Command table[ \t]*$/m);
  if (!commandsHeading) {
    errors.push("docs/verification.md is missing the ## Command table");
  } else {
    const afterHeading = verificationSource.slice(
      commandsHeading.index + commandsHeading[0].length,
    );
    const nextHeading = afterHeading.search(/^## /m);
    const commandsSection = nextHeading === -1 ? afterHeading : afterHeading.slice(0, nextHeading);
    const tableLines = commandsSection
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.startsWith("|"));
    const cellsOf = (line) =>
      line
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim());
    if (tableLines.length < 3) {
      errors.push("docs/verification.md ## Command table has no data rows");
    } else if (!/^\|[\s:|-]+\|$/.test(tableLines[1])) {
      errors.push("docs/verification.md Command table is missing its header separator row");
    } else {
      const header = cellsOf(tableLines[0]).map((cell) => cell.toLowerCase());
      const commandColumn = header.indexOf("command");
      if (commandColumn === -1) {
        errors.push('docs/verification.md Command table needs a "Command" column');
      } else {
        for (const line of tableLines.slice(2)) {
          const cells = cellsOf(line);
          const raw = cells[commandColumn] ?? "";
          const match = raw.match(/^`pnpm ([\w:.-]+)`$/);
          if (!match) {
            errors.push(
              `docs/verification.md Command table row "${line}" must hold a backticked bare "pnpm <script>" command in its Command column`,
            );
            continue;
          }
          const command = match[1];
          verificationCommands.add(command);
          if (!rootScripts.has(command)) {
            errors.push(
              `docs/verification.md Command table lists "pnpm ${command}" but root package.json has no "${command}" script`,
            );
          }
        }
        for (const required of ["verify:edit", "verify:fast", "verify:pr", "verify:release"]) {
          if (!verificationCommands.has(required)) {
            errors.push(`docs/verification.md Command table is missing "pnpm ${required}"`);
          }
        }
      }
    }
  }
}

const agentsFile = join(REPO_DIR, "AGENTS.md");
if (!existsSync(agentsFile)) {
  errors.push("AGENTS.md is missing");
} else {
  const agentsSource = readFileSync(agentsFile, "utf8");
  const linksVerification = [
    ...agentsSource.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g),
  ].some((match) => {
    const target = match[1].split("#")[0].split("?")[0];
    return target === "docs/verification.md" || target === "./docs/verification.md";
  });
  if (!linksVerification) {
    errors.push("AGENTS.md must link docs/verification.md (the canonical command table)");
  }
  if (/^## Commands[ \t]*$/m.test(agentsSource)) {
    errors.push("AGENTS.md must not duplicate the command table; route to docs/verification.md");
  }
}

/* 4d. Getting-started quick start structure --------------------------------- */
for (const locale of ["en", "zh-CN"]) {
  const file = join(APP_DIR, "content", locale, "getting-started.json");
  if (!existsSync(file)) {
    errors.push(`content/${locale}/getting-started.json is missing`);
    continue;
  }
  let data;
  try {
    data = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    errors.push(`could not parse content/${locale}/getting-started.json (${error.message})`);
    continue;
  }
  for (const key of ["before", "paths", "optional", "next"]) {
    if (!data?.[key] || typeof data[key] !== "object") {
      errors.push(
        `content/${locale}/getting-started.json is missing the ${key} quick-start section`,
      );
    }
  }
  for (const key of ["channelNote", "pathsAria"]) {
    if (typeof data?.[key] !== "string" || data[key].length === 0) {
      errors.push(
        `content/${locale}/getting-started.json is missing the ${key} quick-start string`,
      );
    }
  }
  for (const key of ["cli", "npm"]) {
    const path = data?.paths?.[key];
    if (
      !path ||
      typeof path.id !== "string" ||
      typeof path.tab !== "string" ||
      typeof path.sectionTitle !== "string" ||
      !Array.isArray(path.steps) ||
      path.steps.length === 0 ||
      !path.steps.every(
        (step) =>
          step &&
          typeof step.id === "string" &&
          typeof step.label === "string" &&
          (step.codes === undefined ||
            (Array.isArray(step.codes) &&
              step.codes.every((code) => typeof code?.key === "string"))),
      )
    ) {
      errors.push(
        `content/${locale}/getting-started.json paths.${key} must define id, tab, sectionTitle and steps`,
      );
    }
  }
  const nextHrefs = Array.isArray(data?.next?.items)
    ? data.next.items.map((item) => item?.href)
    : [];
  for (const href of [
    "/docs/components",
    "/docs/resources/registry",
    "/docs/foundations",
    "/docs/resources/design-md",
  ]) {
    if (!nextHrefs.includes(href)) {
      errors.push(`content/${locale}/getting-started.json next.items must link ${href}`);
    }
  }
  const optionalIds = Array.isArray(data?.optional?.items)
    ? data.optional.items.map((item) => item?.id)
    : [];
  for (const id of ["tailwind", "dark"]) {
    if (!optionalIds.includes(id)) {
      errors.push(`content/${locale}/getting-started.json optional.items must include ${id}`);
    }
  }
}

for (const readme of ["README.md", "README.zh-CN.md"]) {
  const file = join(REPO_DIR, readme);
  if (!existsSync(file)) {
    errors.push(`${readme} is missing`);
    continue;
  }
  const zhReadme = readme === "README.zh-CN.md";
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/https:\/\/bdesign\.bignose\.xyz(?:\/([^)\s"<>]*))?/g)) {
    const tail = (match[1] ?? "").replace(/[.,;:]$/, "");
    if (tail && /\.[a-z0-9]+$/i.test(tail)) continue;
    const normalized = normalizeHref(tail ? `/${tail}` : "/");
    if (!routes.has(normalized)) {
      errors.push(`${readme}: site link "${match[0]}" has no route`);
      continue;
    }
    const isZhRoute = normalized === "/zh" || normalized.startsWith("/zh/");
    if (zhReadme && !isZhRoute) {
      errors.push(`${readme}: site link "${match[0]}" must point to a /zh/ route`);
    } else if (!zhReadme && isZhRoute) {
      errors.push(`${readme}: site link "${match[0]}" must point to the English default route`);
    }
  }
}

/* 5. Pagefind scope -------------------------------------------------------- */
const docsShellPath = join(APP_DIR, "components/docs-shell.tsx");
if (
  !existsSync(docsShellPath) ||
  !readFileSync(docsShellPath, "utf8").includes("data-pagefind-body")
) {
  errors.push("components/docs-shell.tsx: missing data-pagefind-body on the docs content wrapper");
}
for (const chrome of [
  "components/site-header.tsx",
  "components/site-footer.tsx",
  "components/sidebar.tsx",
]) {
  const file = join(APP_DIR, chrome);
  if (!existsSync(file) || !readFileSync(file, "utf8").includes("data-pagefind-ignore")) {
    errors.push(`${chrome}: missing data-pagefind-ignore`);
  }
}
for (const homeDir of ["app/(en)/(home)", "app/(zh)/zh/(home)"]) {
  const dir = join(APP_DIR, homeDir);
  if (!existsSync(dir)) {
    errors.push(`${homeDir} is missing — the home route groups changed unexpectedly`);
    continue;
  }
  for (const file of walk(dir).filter((path) => path.endsWith(".tsx"))) {
    if (readFileSync(file, "utf8").includes("data-pagefind-body")) {
      errors.push(`${rel(file)}: home pages must not render data-pagefind-body`);
    }
  }
}

// Search panel contract: APG combobox/listbox roles, runtime Pagefind module,
// postbuild noise exclusions, and no legacy PagefindUI CSS or loader.
const searchDialogPath = join(APP_DIR, "components/search-dialog.tsx");
if (!existsSync(searchDialogPath)) {
  errors.push("components/search-dialog.tsx is missing");
} else {
  const source = readFileSync(searchDialogPath, "utf8");
  for (const marker of [
    'role="combobox"',
    "aria-activedescendant",
    "aria-controls",
    'role="listbox"',
    'role="option"',
    "motion-reduce:transition-none",
  ]) {
    if (!source.includes(marker)) {
      errors.push(`components/search-dialog.tsx: missing search contract "${marker}"`);
    }
  }
  if (source.includes("pagefind-ui") || source.includes("PagefindUI")) {
    errors.push("components/search-dialog.tsx: legacy PagefindUI must not return");
  }
}
const searchSitePath = join(APP_DIR, "scripts/lib/search-site.mjs");
if (!existsSync(searchSitePath)) {
  errors.push("scripts/lib/search-site.mjs is missing");
} else {
  const source = readFileSync(searchSitePath, "utf8");
  for (const selector of [
    "[hidden]",
    "[data-demo-preview]",
    "[data-demo]",
    "[data-registry-list]",
    "[data-registry-detail]",
    '"select"',
  ]) {
    if (!source.includes(selector)) {
      errors.push(`scripts/lib/search-site.mjs: exclude selectors lost ${selector}`);
    }
  }
}
const postbuildPath = join(APP_DIR, "scripts/postbuild.mjs");
if (
  !existsSync(postbuildPath) ||
  !readFileSync(postbuildPath, "utf8").includes("SEARCH_EXCLUDE_SELECTORS")
) {
  errors.push("scripts/postbuild.mjs: Pagefind must run with SEARCH_EXCLUDE_SELECTORS");
}
if (readFileSync(join(APP_DIR, "app/globals.css"), "utf8").includes(".pagefind-ui")) {
  errors.push("app/globals.css: legacy .pagefind-ui styles must not return");
}

/* 6. Redirect manifest + tracked nginx snippet ----------------------------- */
const manifest = buildRedirectManifest();
const redirectErrors = [
  ...validateRedirectManifest(manifest),
  ...validateRedirectFixtureCoverage(manifest),
];
for (const error of redirectErrors) errors.push(`redirects: ${error}`);
const nginxPath = join(APP_DIR, "nginx/redirects.conf");
if (!existsSync(nginxPath)) {
  errors.push("nginx/redirects.conf is missing");
} else if (readFileSync(nginxPath, "utf8") !== renderNginxConf(manifest)) {
  errors.push(
    "nginx/redirects.conf is stale — regenerate it from scripts/lib/redirects.mjs renderNginxConf",
  );
}
const headersPath = join(APP_DIR, "nginx/headers.conf");
if (!allowsSameOriginFraming(SECURITY_HEADERS)) {
  errors.push(
    "security-headers: same-origin framing is blocked — template previews embed /templates/<slug>/app/ in a same-origin iframe (use X-Frame-Options SAMEORIGIN and/or CSP frame-ancestors 'self')",
  );
}
if (!existsSync(headersPath)) {
  errors.push("nginx/headers.conf is missing");
} else if (readFileSync(headersPath, "utf8") !== renderNginxHeadersConf()) {
  errors.push(
    "nginx/headers.conf is stale — regenerate it from scripts/lib/security-headers.mjs renderNginxHeadersConf",
  );
}

/* 7. AI patterns manifest --------------------------------------------------- */
const aiPatterns = {};
for (const locale of ["en", "zh-CN"]) {
  const file = join(APP_DIR, "content", locale, "ai-patterns.json");
  if (!existsSync(file)) {
    errors.push(`content/${locale}/ai-patterns.json is missing`);
    continue;
  }
  try {
    aiPatterns[locale] = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    errors.push(`content/${locale}/ai-patterns.json: invalid JSON (${error.message})`);
  }
}

function compareManifestShape(en, zh, path) {
  const enType = Array.isArray(en) ? "array" : en === null ? "null" : typeof en;
  const zhType = Array.isArray(zh) ? "array" : zh === null ? "null" : typeof zh;
  if (enType !== zhType) {
    errors.push(`ai-patterns parity: ${path} is ${enType} in en and ${zhType} in zh-CN`);
    return;
  }
  if (enType === "array") {
    if (en.length !== zh.length) {
      errors.push(`ai-patterns parity: ${path} length ${en.length} != ${zh.length}`);
    }
    for (let index = 0; index < Math.min(en.length, zh.length); index += 1) {
      compareManifestShape(en[index], zh[index], `${path}[${index}]`);
    }
    return;
  }
  if (enType === "object") {
    const enKeys = Object.keys(en).sort();
    const zhKeys = Object.keys(zh).sort();
    for (const key of enKeys) {
      if (!Object.hasOwn(zh, key))
        errors.push(`ai-patterns parity: ${path}.${key} missing in zh-CN`);
    }
    for (const key of zhKeys) {
      if (!Object.hasOwn(en, key)) errors.push(`ai-patterns parity: ${path}.${key} missing in en`);
    }
    for (const key of enKeys) {
      if (Object.hasOwn(zh, key)) compareManifestShape(en[key], zh[key], `${path}.${key}`);
    }
  }
}

const registryNames = new Set(registryEntries.map((entry) => entry.name));
const conversationNames = new Set(
  registryEntries.filter((entry) => entry.category === "Conversation").map((entry) => entry.name),
);

if (aiPatterns.en && aiPatterns["zh-CN"]) {
  compareManifestShape(aiPatterns.en, aiPatterns["zh-CN"], "$");
  const enPatterns = Array.isArray(aiPatterns.en.patterns) ? aiPatterns.en.patterns : [];
  const zhPatterns = Array.isArray(aiPatterns["zh-CN"].patterns)
    ? aiPatterns["zh-CN"].patterns
    : [];
  const manifestSlugs = enPatterns.map((pattern) => pattern.slug);
  const routePatternSlugs = [...routes]
    .filter((route) => route.startsWith("/docs/patterns/ai/"))
    .map((route) => route.slice("/docs/patterns/ai/".length));
  if (new Set(manifestSlugs).size !== manifestSlugs.length) {
    errors.push("ai-patterns manifest has duplicate pattern slugs");
  }
  for (const slug of routePatternSlugs) {
    if (!manifestSlugs.includes(slug)) {
      errors.push(
        `ai-patterns manifest is missing pattern "${slug}" for route /docs/patterns/ai/${slug}`,
      );
    }
  }
  for (const slug of manifestSlugs) {
    if (!routePatternSlugs.includes(slug)) {
      errors.push(
        `ai-patterns manifest pattern "${slug}" has no app route /docs/patterns/ai/${slug}`,
      );
    }
  }
  if (enPatterns.length !== zhPatterns.length) {
    errors.push(
      `ai-patterns parity: ${enPatterns.length} en patterns != ${zhPatterns.length} zh-CN patterns`,
    );
  }

  const covered = new Set();
  for (const [index, pattern] of enPatterns.entries()) {
    const zhPattern = zhPatterns[index];
    const slug = pattern.slug;
    if (zhPattern) {
      if (pattern.demoName !== zhPattern.demoName) {
        errors.push(`ai-patterns parity: patterns[${index}].demoName differs between locales`);
      }
      if (JSON.stringify(pattern.related) !== JSON.stringify(zhPattern.related)) {
        errors.push(`ai-patterns parity: patterns[${index}].related differs between locales`);
      }
      if (
        JSON.stringify(pattern.elements.map((entry) => entry.component)) !==
        JSON.stringify(zhPattern.elements.map((entry) => entry.component))
      ) {
        errors.push(
          `ai-patterns parity: patterns[${index}].elements components differ between locales`,
        );
      }
      if (
        JSON.stringify(pattern.whenNotToUse.map((entry) => entry.target)) !==
        JSON.stringify(zhPattern.whenNotToUse.map((entry) => entry.target))
      ) {
        errors.push(
          `ai-patterns parity: patterns[${index}].whenNotToUse targets differ between locales`,
        );
      }
    }

    const demoFile = join(APP_DIR, "components/pattern-demos", `ai-${slug}.demo.tsx`);
    if (!existsSync(demoFile)) {
      errors.push(`ai-patterns: missing demo file components/pattern-demos/ai-${slug}.demo.tsx`);
    } else if (!readFileSync(demoFile, "utf8").includes(`export const ${pattern.demoName}`)) {
      errors.push(`ai-patterns: ai-${slug}.demo.tsx does not export ${pattern.demoName}`);
    }
    const enDemoFile = join(APP_DIR, "components/pattern-demos", `ai-${slug}.demo.en.tsx`);
    if (!existsSync(enDemoFile)) {
      errors.push(`ai-patterns: missing demo file components/pattern-demos/ai-${slug}.demo.en.tsx`);
    } else if (!readFileSync(enDemoFile, "utf8").includes(`export const ${pattern.demoName}`)) {
      errors.push(`ai-patterns: ai-${slug}.demo.en.tsx does not export ${pattern.demoName}`);
    }

    for (const element of pattern.elements ?? []) {
      if (!registryNames.has(element.component)) {
        errors.push(
          `ai-patterns: pattern "${slug}" references unknown component "${element.component}"`,
        );
        continue;
      }
      if (!conversationNames.has(element.component)) {
        errors.push(
          `ai-patterns: pattern "${slug}" references "${element.component}", which is not a Conversation component`,
        );
      }
      covered.add(element.component);
    }

    for (const related of pattern.related ?? []) {
      if (!manifestSlugs.includes(related)) {
        errors.push(
          `ai-patterns: pattern "${slug}" related "${related}" is not a manifest pattern`,
        );
      } else if (!routes.has(`/docs/patterns/ai/${related}`)) {
        errors.push(
          `ai-patterns: pattern "${slug}" related route /docs/patterns/ai/${related} is missing`,
        );
      }
    }

    for (const item of pattern.whenNotToUse ?? []) {
      const target = item.target ?? {};
      if (target.kind === "component") {
        const entry = registryEntries.find((candidate) => candidate.name === target.name);
        if (!entry) {
          errors.push(
            `ai-patterns: pattern "${slug}" whenNotToUse component "${target.name}" is not in the registry`,
          );
        } else if (!routes.has(`/docs/components/${entry.slug}`)) {
          errors.push(
            `ai-patterns: pattern "${slug}" whenNotToUse component route /docs/components/${entry.slug} is missing`,
          );
        }
      } else if (target.kind === "pattern") {
        if (!manifestSlugs.includes(target.slug)) {
          errors.push(
            `ai-patterns: pattern "${slug}" whenNotToUse pattern "${target.slug}" is not a manifest pattern`,
          );
        } else if (!routes.has(`/docs/patterns/ai/${target.slug}`)) {
          errors.push(
            `ai-patterns: pattern "${slug}" whenNotToUse pattern route /docs/patterns/ai/${target.slug} is missing`,
          );
        }
      } else if (target.kind === "route") {
        if (typeof target.href !== "string" || !routes.has(normalizeHref(target.href))) {
          errors.push(
            `ai-patterns: pattern "${slug}" whenNotToUse route "${target.href}" is missing`,
          );
        }
      } else {
        errors.push(
          `ai-patterns: pattern "${slug}" whenNotToUse has unknown target kind "${target.kind}"`,
        );
      }
    }
  }

  for (const name of conversationNames) {
    if (!covered.has(name)) {
      errors.push(`ai-patterns: Conversation component "${name}" is not used by any pattern`);
    }
  }

  const routeTables = [
    { label: "content/en/routes.json", table: routesJson },
    { label: "content/zh-CN/routes.json", table: zhRoutesJson },
  ];
  for (const { label, table } of routeTables) {
    for (const slug of manifestSlugs) {
      const route = `/docs/patterns/ai/${slug}`;
      const meta = table[route];
      if (!meta) continue;
      if (meta.kind !== "ai-pattern") {
        errors.push(`${label} ${route} kind is "${meta.kind}", expected "ai-pattern"`);
      }
    }

    for (const pattern of enPatterns) {
      const meta = table[`/docs/patterns/ai/${pattern.slug}`];
      if (!meta) continue;
      const tocIds = new Set((meta.toc ?? []).map((item) => item.id));
      for (const required of [
        "demo",
        "elements",
        "states",
        "when-to-use",
        "when-not-to-use",
        "related",
      ]) {
        if (!tocIds.has(required)) {
          errors.push(`${label} /docs/patterns/ai/${pattern.slug} TOC is missing "${required}"`);
        }
      }
      const decisionsToc = tocIds.has("decisions");
      if (pattern.decisions?.length > 0 && !decisionsToc) {
        errors.push(`${label} /docs/patterns/ai/${pattern.slug} TOC is missing "decisions"`);
      }
      if ((!pattern.decisions || pattern.decisions.length === 0) && decisionsToc) {
        errors.push(
          `${label} /docs/patterns/ai/${pattern.slug} TOC has "decisions" without decisions`,
        );
      }
    }
  }
}

/* Report ------------------------------------------------------------------- */
if (errors.length > 0) {
  console.error(`docs check failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

const scanned = files.filter((path) => /\.(?:tsx?|css|svg)$/.test(path)).length + brandSvgs.length;
console.log(
  `docs check passed: registry fresh, docs CSS free of raw colors, ${scanned} files free of the removed ` +
    `bd-breakout and max-w-[42rem] utilities (brand SVGs use token values and match the wordmark and favicon), ` +
    `${routes.size} routes derived (${enRouteCount} en + ${zhRouteCount} zh) and links resolve, ` +
    `resources nav complete, changelog content matches CHANGELOG.md, verification commands and AGENTS.md routing exist, ` +
    `quick-start links exist, Pagefind scope ` +
    `intact, ${aiPatterns.en?.patterns?.length ?? 0} AI patterns cover ` +
    `${conversationNames.size} Conversation components, redirects (${manifest.cases.length} cases) and nginx snippet fresh`,
);
