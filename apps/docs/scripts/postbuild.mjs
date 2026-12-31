#!/usr/bin/env node
/**
 * Post-build steps for the static export:
 *   - build a temporary search copy of the HTML (metadata, heading weights, no
 *     generated ids), index it with Pagefind, and verify en + zh-cn indexes and the
 *     per-locale `search-pages-*.json` records used by the client search panel
 *   - run the translation gate against the built HTML (English visible text free of CJK,
 *     Chinese pages present and localized)
 *   - generate `<route>.md` for all 92 docs routes in both locales (templates excluded) plus
 *     mds/llms manifests
 *   - copy DESIGN.md to out/design.md and verify every endpoint, front matter field,
 *     llms.txt listing, llms-full.txt body and raw source
 *   - emit the 301 redirect manifest (out/_redirects.json) and nginx snippet
 *     (out/nginx-redirects.conf) covering legacy /components|foundations|patterns|
 *     resources aliases, removed ai-chat pages, the removed AI Patterns hub and
 *     renamed component pages; indexable /docs/... pages never redirect
 *   - verify out/r/ contains the exact fresh registry catalog and item JSON files
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { discoverMarkdownRoutes, generateDocsMarkdown } from "./generate-markdown.mjs";
import { generateRegistry, validateRegistry } from "./gen-shadcn-registry.mjs";
import {
  buildRedirectManifest,
  renderNginxConf,
  renderRedirectsJson,
  validateRedirectFixtureCoverage,
  validateRedirectManifest,
} from "./lib/redirects.mjs";
import {
  buildSearchSite,
  SEARCH_EXCLUDE_SELECTORS,
  SEARCH_PAGE_COUNT_PER_LOCALE,
  SEARCH_PAGES_FILES,
} from "./lib/search-site.mjs";

const OUT = "out";
const CANONICAL_ORIGIN = "https://bdesign.bignose.xyz";
const RELEASE_VERSION = JSON.parse(
  readFileSync("../../packages/react/package.json", "utf8"),
).version;

// Search indexes a temporary copy of the built HTML: the deployed DOM keeps the
// generated ids Base UI hydrates against, while the index receives metadata,
// heading weights and clean anchors. Noisy UI chrome (hidden tab panels, demo
// previews/code, registry workbench rows, buttons) is excluded by selector.
const searchSiteDir = mkdtempSync(join(tmpdir(), "bdesign-search-site-"));
let indexStatus = 1;
try {
  const searchPages = buildSearchSite({ outDir: OUT, siteDir: searchSiteDir });
  for (const [locale, file] of Object.entries(SEARCH_PAGES_FILES)) {
    writeFileSync(join(OUT, file), JSON.stringify(searchPages[locale]));
  }
  rmSync(join(OUT, "pagefind"), { recursive: true, force: true });
  const result = spawnSync(
    "pnpm",
    [
      "exec",
      "pagefind",
      "--site",
      searchSiteDir,
      "--output-path",
      resolve(OUT, "pagefind"),
      "--exclude-selectors",
      SEARCH_EXCLUDE_SELECTORS,
    ],
    { stdio: "inherit" },
  );
  indexStatus = result.status ?? 1;
} finally {
  rmSync(searchSiteDir, { recursive: true, force: true });
}
if (indexStatus !== 0) process.exit(indexStatus);

const searchPageProblems = [];
const searchPagesByLocale = {};
for (const [locale, file] of Object.entries(SEARCH_PAGES_FILES)) {
  const path = join(OUT, file);
  if (!existsSync(path)) {
    searchPageProblems.push(`out/${file} is missing`);
    continue;
  }
  try {
    const pages = JSON.parse(readFileSync(path, "utf8"));
    searchPagesByLocale[locale] = pages;
    if (!Array.isArray(pages) || pages.length !== SEARCH_PAGE_COUNT_PER_LOCALE) {
      searchPageProblems.push(
        `out/${file} has ${Array.isArray(pages) ? pages.length : "no"} pages; expected ${SEARCH_PAGE_COUNT_PER_LOCALE}`,
      );
      continue;
    }
    const seen = new Set();
    for (const page of pages) {
      for (const field of ["url", "title", "category", "kind", "slug", "description"]) {
        if (typeof page[field] !== "string" || page[field].length === 0) {
          searchPageProblems.push(`out/${file}: ${page.url ?? "entry"} lacks "${field}"`);
        }
      }
      if (seen.has(page.url)) searchPageProblems.push(`out/${file}: duplicate ${page.url}`);
      seen.add(page.url);
    }
  } catch (error) {
    searchPageProblems.push(`out/${file} is invalid JSON (${error.message})`);
  }
}
if (searchPageProblems.length > 0) {
  console.error(`docs: search page verification failed (${searchPageProblems.length} problem(s)):`);
  for (const problem of searchPageProblems) console.error(`  - ${problem}`);
  process.exit(1);
}

const pagefindProblems = [];
const pagefindEntryPath = join(OUT, "pagefind", "pagefind-entry.json");
let pagefindEntry = null;
try {
  pagefindEntry = JSON.parse(readFileSync(pagefindEntryPath, "utf8"));
} catch {
  pagefindProblems.push("out/pagefind/pagefind-entry.json is missing or invalid");
}
if (pagefindEntry) {
  for (const lang of ["en", "zh-cn"]) {
    const entry = pagefindEntry.languages?.[lang];
    if (!entry || !(entry.page_count > 0)) {
      pagefindProblems.push(`Pagefind index "${lang}" is missing or empty`);
    }
  }
  const indexed = Object.values(pagefindEntry.languages ?? {}).reduce(
    (sum, entry) => sum + (entry.page_count ?? 0),
    0,
  );
  if (indexed !== 184) {
    pagefindProblems.push(`Pagefind indexed ${indexed} pages; expected 184 (92 per locale)`);
  }
}
if (pagefindProblems.length > 0) {
  console.error(`docs: Pagefind verification failed (${pagefindProblems.length} problem(s)):`);
  for (const problem of pagefindProblems) console.error(`  - ${problem}`);
  process.exit(1);
}

/* Built HTML translation parity -------------------------------------------- */
const translationCheck = spawnSync(
  process.execPath,
  ["scripts/check-translations.mjs", "--out", OUT],
  { stdio: "inherit" },
);
if (translationCheck.status !== 0) {
  console.error("docs: built HTML translation parity check failed");
  process.exit(translationCheck.status ?? 1);
}

/* Markdown endpoints + llms manifests ------------------------------------- */
let markdown = null;
try {
  markdown = generateDocsMarkdown(OUT);
} catch (error) {
  console.error(`docs: Markdown generation failed: ${error.message}`);
  process.exit(1);
}

const targetRoutes = JSON.parse(readFileSync("content/en/routes.json", "utf8")).routes;
const TEMPLATE_ROUTE_KINDS = new Set(["template-index", "template"]);
const markdownProblems = [];
const expectedLocales = [
  { locale: "en", prefix: "" },
  { locale: "zh-CN", prefix: "zh/" },
];
const expectedMdUrls = { en: [], "zh-CN": [] };
for (const { locale, prefix } of expectedLocales) {
  const langValue = JSON.stringify(locale);
  for (const [logical, meta] of Object.entries(targetRoutes)) {
    if (TEMPLATE_ROUTE_KINDS.has(meta.kind)) continue;
    const base = logical === "/" ? "index" : logical.slice(1);
    const mdRelative = `${prefix}${base}.md`;
    const mdPath = join(OUT, mdRelative);
    const mdUrl = `${CANONICAL_ORIGIN}/${mdRelative}`;
    expectedMdUrls[locale].push(mdUrl);
    if (!existsSync(mdPath)) {
      markdownProblems.push(`missing out/${mdRelative}`);
      continue;
    }
    const text = readFileSync(mdPath, "utf8");
    if (text.trim().length === 0) {
      markdownProblems.push(`empty out/${mdRelative}`);
      continue;
    }
    if (!text.startsWith("---\n")) {
      markdownProblems.push(`out/${mdRelative} has no front matter`);
      continue;
    }
    const frontMatter = text.slice(4, text.indexOf("\n---", 4));
    for (const field of [
      "title",
      "description",
      "url",
      "lang",
      "canonical",
      "alternates",
      "version",
    ]) {
      if (
        !new RegExp(`^${field}:`, "m").test(frontMatter) &&
        !(field === "alternates" && /^alternates:/m.test(frontMatter))
      ) {
        markdownProblems.push(`out/${mdRelative} front matter lacks ${field}`);
      }
    }
    if (!frontMatter.includes(`lang: ${langValue}`)) {
      markdownProblems.push(`out/${mdRelative} front matter lang is not ${locale}`);
    }
    if (!frontMatter.includes(`version: "${RELEASE_VERSION}"`)) {
      markdownProblems.push(`out/${mdRelative} front matter version is not ${RELEASE_VERSION}`);
    }
    if (!frontMatter.includes("  en: ") || !frontMatter.includes(`  "zh-CN": `)) {
      markdownProblems.push(`out/${mdRelative} front matter lacks en/zh-CN markdown alternates`);
    }
  }
}

const llmsPath = join(OUT, "llms.txt");
const zhLlmsPath = join(OUT, "zh", "llms.txt");
const fullPath = join(OUT, "llms-full.txt");
const zhFullPath = join(OUT, "zh", "llms-full.txt");
const llms = existsSync(llmsPath) ? readFileSync(llmsPath, "utf8") : "";
const zhLlms = existsSync(zhLlmsPath) ? readFileSync(zhLlmsPath, "utf8") : "";
for (const [locale, content, file] of [
  ["en", llms, "out/llms.txt"],
  ["zh-CN", zhLlms, "out/zh/llms.txt"],
]) {
  if (content.trim().length === 0) {
    markdownProblems.push(`${file} is missing or empty`);
    continue;
  }
  for (const mdUrl of expectedMdUrls[locale]) {
    if (!content.includes(mdUrl)) markdownProblems.push(`${file} does not list ${mdUrl}`);
  }
  for (const required of [`${CANONICAL_ORIGIN}/r/registry.json`, `${CANONICAL_ORIGIN}/design.md`]) {
    if (!content.includes(required)) markdownProblems.push(`${file} does not list ${required}`);
  }
}
if (!llms.includes(`${CANONICAL_ORIGIN}/llms-full.txt`)) {
  markdownProblems.push("out/llms.txt does not link /llms-full.txt");
}
if (!llms.includes(`${CANONICAL_ORIGIN}/zh/llms.txt`)) {
  markdownProblems.push("out/llms.txt does not link /zh/llms.txt");
}
if (!zhLlms.includes(`${CANONICAL_ORIGIN}/zh/llms-full.txt`)) {
  markdownProblems.push("out/zh/llms.txt does not link /zh/llms-full.txt");
}
if (!zhLlms.includes(`${CANONICAL_ORIGIN}/llms.txt`)) {
  markdownProblems.push("out/zh/llms.txt does not link /llms.txt");
}
for (const [locale, file] of [
  ["en", fullPath],
  ["zh-CN", zhFullPath],
]) {
  const content = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (content.trim().length === 0) {
    markdownProblems.push(`${file} is missing or empty`);
    continue;
  }
  for (const mdUrl of expectedMdUrls[locale]) {
    if (!content.includes(`<!-- source: ${mdUrl} -->`)) {
      markdownProblems.push(`${file} does not include ${mdUrl}`);
    }
  }
}

const designMd = readFileSync("../../DESIGN.md", "utf8");
if (designMd.trim().length === 0) markdownProblems.push("DESIGN.md is empty");
writeFileSync(join(OUT, "design.md"), designMd);
if (
  !existsSync(join(OUT, "design.md")) ||
  readFileSync(join(OUT, "design.md"), "utf8") !== designMd
) {
  markdownProblems.push("out/design.md does not match the raw DESIGN.md source");
}

const discovered = discoverMarkdownRoutes(OUT);
if (discovered.length !== 186) {
  markdownProblems.push(`discovered ${discovered.length} Markdown routes; expected 186`);
}

if (markdownProblems.length > 0) {
  console.error(
    `docs: Markdown endpoint verification failed (${markdownProblems.length} problem(s)):`,
  );
  for (const problem of markdownProblems) console.error(`  - ${problem}`);
  process.exit(1);
}

/* Redirect manifest -------------------------------------------------------- */
const manifest = buildRedirectManifest();
const redirectProblems = [
  ...validateRedirectManifest(manifest),
  ...validateRedirectFixtureCoverage(manifest),
];
if (redirectProblems.length > 0) {
  console.error(
    `docs: redirect manifest verification failed (${redirectProblems.length} problem(s)):`,
  );
  for (const problem of redirectProblems) console.error(`  - ${problem}`);
  process.exit(1);
}
writeFileSync(join(OUT, "_redirects.json"), renderRedirectsJson(manifest));
writeFileSync(join(OUT, "nginx-redirects.conf"), renderNginxConf(manifest));

/* Registry verification ---------------------------------------------------- */
const registry = generateRegistry();
const registryErrors = validateRegistry(registry);
if (registryErrors.length > 0) {
  console.error(`docs: fresh registry validation failed (${registryErrors.length} error(s)):`);
  for (const error of registryErrors) console.error(`  - ${error}`);
  process.exit(1);
}

const registryProblems = [];
const outRegistryDir = join(OUT, "r");
for (const [name, expected] of registry.files) {
  const file = join(outRegistryDir, name);
  if (!existsSync(file)) {
    registryProblems.push(`missing out/r/${name}`);
    continue;
  }
  if (readFileSync(file, "utf8") !== expected) {
    registryProblems.push(`stale out/r/${name}`);
  }
}
if (existsSync(outRegistryDir)) {
  for (const name of readdirSync(outRegistryDir)) {
    if (!registry.files.has(name)) registryProblems.push(`unexpected out/r/${name}`);
  }
}
if (registryProblems.length > 0) {
  console.error(
    `docs: built registry is missing or differs from fresh generation (${registryProblems.length} problem(s)):`,
  );
  for (const problem of registryProblems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(
  `docs: Pagefind indexes verified (en ${pagefindEntry.languages.en.page_count} + zh-cn ${pagefindEntry.languages["zh-cn"].page_count} pages)`,
);
console.log(
  `docs: search pages verified (en ${searchPagesByLocale.en.length} + zh ${searchPagesByLocale.zh.length} pages)`,
);
console.log(
  `docs: ${markdown.entries.length} Markdown endpoint(s), llms.txt, zh/llms.txt, llms-full.txt, zh/llms-full.txt and design.md verified`,
);
console.log(
  `docs: redirect manifest verified (${manifest.cases.length} cases; ${manifest.counts["legacy-section"]} legacy, ${manifest.counts["renamed-page"]} renamed, ${manifest.counts["removed-page"]} removed, ${manifest.counts["removed-page-localized"]} localized removed)`,
);
console.log(`docs: out/r verified (${registry.files.size} files match fresh generation)`);
