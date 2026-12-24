#!/usr/bin/env node
/**
 * Post-build steps for the static export:
 *   - index out/ with Pagefind
 *   - generate `<route>.md` for every exported docs page and out/llms.txt
 *   - verify every docs route has a non-empty Markdown file and llms.txt lists every .md URL
 *     plus the /r registry catalog
 *   - write static legacy redirect pages (meta refresh + canonical + visible link) for every
 *     old /components, /foundations, /patterns and /resources URL, plus the removed
 *     /docs/patterns/ai-chat and /patterns/ai-chat pages pointing at /docs/components/chat/
 *   - verify out/r/ contains the exact fresh registry catalog and item JSON files
 *
 * Reads the exported tree under out/ (Next runs with trailingSlash true and the site at the
 * root); writes out/pagefind/, out/**\/*.md, out/llms.txt and redirect index.html files. Fails
 * when Pagefind exits non-zero, when out/docs is missing or yields no docs routes, when Markdown
 * generation or a non-empty .md / llms.txt listing check fails, when no legacy section pages are
 * found to redirect, or when out/r differs from fresh generation.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { discoverDocsRoutes, generateDocsMarkdown } from "./generate-markdown.mjs";
import { generateRegistry, validateRegistry } from "./gen-shadcn-registry.mjs";

const OUT = "out";
const CANONICAL_ORIGIN = "https://bdesign.bignose.xyz";
const LEGACY_SECTIONS = ["components", "foundations", "patterns", "resources"];

// Manual source files stay mounted for the Markdown endpoints, but search keeps
// the original behaviour of indexing only the default CLI panel.
const result = spawnSync(
  "pnpm",
  ["exec", "pagefind", "--site", OUT, "--exclude-selectors", '[data-install-panel="manual"]'],
  { stdio: "inherit" },
);
if (result.status !== 0) process.exit(result.status ?? 1);

const docsRoot = join(OUT, "docs");
if (!existsSync(docsRoot)) {
  console.error("docs: out/docs is missing; legacy redirect pages cannot be derived");
  process.exit(1);
}

/* Markdown endpoints + /llms.txt ------------------------------------------ */
let markdownCount = 0;
try {
  const result = generateDocsMarkdown(OUT);
  markdownCount = result.entries.length;
} catch (error) {
  console.error(`docs: Markdown generation failed: ${error.message}`);
  process.exit(1);
}

const markdownRoutes = discoverDocsRoutes(OUT);
const markdownProblems = [];
if (markdownRoutes.length === 0) {
  markdownProblems.push("no docs routes found under out/docs");
}
const llmsPath = join(OUT, "llms.txt");
const llms = existsSync(llmsPath) ? readFileSync(llmsPath, "utf8") : "";
if (llms.trim().length === 0) markdownProblems.push("out/llms.txt is missing or empty");
for (const { route } of markdownRoutes) {
  const mdRelative = `${route.slice(1)}.md`;
  const mdPath = join(OUT, mdRelative);
  if (!existsSync(mdPath)) {
    markdownProblems.push(`missing out/${mdRelative}`);
    continue;
  }
  if (readFileSync(mdPath, "utf8").trim().length === 0) {
    markdownProblems.push(`empty out/${mdRelative}`);
  }
  const mdUrl = `${CANONICAL_ORIGIN}${route}.md`;
  if (!llms.includes(mdUrl)) {
    markdownProblems.push(`out/llms.txt does not list ${mdUrl}`);
  }
}
if (!llms.includes(`${CANONICAL_ORIGIN}/r/registry.json`)) {
  markdownProblems.push("out/llms.txt does not list the registry catalog");
}
if (markdownProblems.length > 0) {
  console.error(
    `docs: Markdown endpoint verification failed (${markdownProblems.length} problem(s)):`,
  );
  for (const problem of markdownProblems) console.error(`  - ${problem}`);
  process.exit(1);
}

/** `/docs/components/button` -> `/docs/components/button/` */
function targetFor(docsPath) {
  return `${docsPath.replace(/\/$/, "")}/`;
}

function redirectPage(target) {
  const canonical = `${CANONICAL_ORIGIN}${target}`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>页面已迁移 · bdesign</title>
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="canonical" href="${canonical}">
</head>
<body>
<p>此页面已迁移到 <a href="${target}">${target}</a>。</p>
</body>
</html>
`;
}

function writeRedirectFile(relativeDir, target) {
  const dir = join(OUT, relativeDir);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), redirectPage(target));
}

function writeRedirect(sourcePath, target = targetFor(sourcePath)) {
  writeRedirectFile(sourcePath.replace(/^\/docs\//, ""), target);
}

let count = 0;
for (const section of LEGACY_SECTIONS) {
  const sectionDir = join(docsRoot, section);
  if (!existsSync(sectionDir)) continue;
  // patterns and resources have no index page; their old section URLs never existed either.
  if (existsSync(join(sectionDir, "index.html"))) {
    writeRedirect(`/docs/${section}`);
    count += 1;
  }
  for (const entry of readdirSync(sectionDir)) {
    const child = join(sectionDir, entry);
    if (!statSync(child).isDirectory() || !existsSync(join(child, "index.html"))) continue;
    writeRedirect(`/docs/${section}/${entry}`);
    count += 1;
  }
}

// Removed pages redirect to their replacement route at both the docs and legacy URLs.
for (const dir of ["docs/patterns/ai-chat", "patterns/ai-chat"]) {
  writeRedirectFile(dir, "/docs/components/chat/");
  count += 1;
}

if (count === 0) {
  console.error("docs: no /docs sections found under out/docs; legacy redirects were not written");
  process.exit(1);
}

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

console.log(`docs: Pagefind index in out/pagefind, ${count} legacy redirect page(s) written`);
console.log(
  `docs: ${markdownCount} Markdown endpoint(s) and out/llms.txt verified for ${markdownRoutes.length} docs route(s)`,
);
console.log(`docs: out/r verified (${registry.files.size} files match fresh generation)`);
