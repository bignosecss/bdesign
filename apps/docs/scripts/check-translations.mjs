#!/usr/bin/env node
/**
 * Translation parity gate for the docs content layer.
 *
 * Default run (no flags):
 *   - content/en/*.json and content/zh-CN/*.json must exist with identical file
 *     sets and identical deep key / array-length structure
 *   - every string leaf must be non-empty
 *   - every remaining "TODO_EN" placeholder is counted per file and fails the gate
 *   - every component demo module (*.demo.tsx) must have an English sibling
 *     (*.demo.en.tsx), both under packages/react/src/components and
 *     apps/docs/components/pattern-demos
 *
 * With --out <dir> (for example --out out after pnpm docs:build):
 *   - every English HTML route's visible text must contain no CJK
 *   - every Chinese route must exist with CJK visible text (full locale parity)
 *
 * Writes nothing. Exits non-zero on any gap; prints per-file placeholder counts.
 * `pnpm check` runs the structure gate and `pnpm docs:build` postbuild runs
 * `--out out`, so built English pages cannot leak CJK and Chinese pages stay complete.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "parse5";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP_DIR = join(HERE, "..");
const REPO_DIR = join(APP_DIR, "../..");
const CONTENT_DIR = join(APP_DIR, "content");
const LOCALES = ["en", "zh-CN"];
const REQUIRED_MODULES = [
  "ui",
  "routes",
  "home",
  "docs",
  "getting-started",
  "foundations",
  "patterns",
  "ai-patterns",
  "changelog",
  "resources",
  "components",
  "a11y",
  "vocabulary",
  "showcase",
];

const args = process.argv.slice(2);
let outDir = null;
for (let index = 0; index < args.length; index += 1) {
  if (args[index] === "--out") {
    outDir = args[index + 1] ? join(process.cwd(), args[index + 1]) : null;
    if (!outDir) {
      console.error("check-translations: --out needs a directory");
      process.exit(2);
    }
    index += 1;
  } else {
    console.error(`check-translations: unknown argument ${args[index]}`);
    process.exit(2);
  }
}

const errors = [];
const placeholderCounts = {};
const stringCounts = {};

function typeOf(value) {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  return typeof value;
}

function compareStructure(en, zh, file, path, source) {
  const enType = typeOf(en);
  const zhType = typeOf(zh);
  if (enType !== zhType) {
    errors.push(`${file}: ${path || "$"} type ${enType} != ${zhType}`);
    return;
  }
  if (enType === "array") {
    if (en.length !== zh.length) {
      errors.push(`${file}: ${path} length ${en.length} != ${zh.length}`);
    }
    for (let index = 0; index < Math.min(en.length, zh.length); index += 1) {
      compareStructure(en[index], zh[index], file, `${path}[${index}]`, source);
    }
    return;
  }
  if (enType === "object") {
    const enKeys = Object.keys(en).sort();
    const zhKeys = Object.keys(zh).sort();
    for (const key of enKeys) {
      if (!Object.hasOwn(zh, key)) {
        errors.push(`${file}: ${path ? `${path}.` : ""}${key} missing in zh-CN`);
      }
    }
    for (const key of zhKeys) {
      if (!Object.hasOwn(en, key)) {
        errors.push(`${file}: ${path ? `${path}.` : ""}${key} missing in en`);
      }
    }
    for (const key of enKeys) {
      if (!Object.hasOwn(zh, key)) continue;
      compareStructure(en[key], zh[key], file, `${path ? `${path}.` : ""}${key}`, source);
    }
    return;
  }
  if (enType === "string") {
    stringCounts[file] = (stringCounts[file] ?? 0) + 1;
    if (typeof en === "string") {
      const matches = en.match(/TODO_EN/g);
      if (matches) {
        placeholderCounts[file] = (placeholderCounts[file] ?? 0) + matches.length;
      }
    }
    for (const [locale, value] of [
      ["en", en],
      ["zh-CN", zh],
    ]) {
      if (typeof value === "string" && value.trim() === "") {
        errors.push(`${locale}/${file}: ${path} is empty`);
      }
    }
  }
}

/* JSON structural parity + placeholders + non-empty ----------------------- */
const filesByLocale = {};
for (const locale of LOCALES) {
  const dir = join(CONTENT_DIR, locale);
  const names = existsSync(dir)
    ? readdirSync(dir)
        .filter((name) => name.endsWith(".json"))
        .sort()
    : [];
  filesByLocale[locale] = names;
  for (const module of REQUIRED_MODULES) {
    if (!names.includes(`${module}.json`)) {
      errors.push(`content/${locale}/${module}.json is missing`);
    }
  }
}
for (const name of filesByLocale.en) {
  if (!filesByLocale["zh-CN"].includes(name)) {
    errors.push(`content/zh-CN/${name} is missing (present in en)`);
  }
}
for (const name of filesByLocale["zh-CN"]) {
  if (!filesByLocale.en.includes(name)) {
    errors.push(`content/en/${name} is missing (present in zh-CN)`);
  }
}
for (const name of filesByLocale.en) {
  if (!filesByLocale["zh-CN"].includes(name)) continue;
  let enData;
  let zhData;
  try {
    enData = JSON.parse(readFileSync(join(CONTENT_DIR, "en", name), "utf8"));
  } catch (error) {
    errors.push(`content/en/${name}: invalid JSON (${error.message})`);
    continue;
  }
  try {
    zhData = JSON.parse(readFileSync(join(CONTENT_DIR, "zh-CN", name), "utf8"));
  } catch (error) {
    errors.push(`content/zh-CN/${name}: invalid JSON (${error.message})`);
    continue;
  }
  compareStructure(enData, zhData, name, "", name);
}

/* Missing English demo modules -------------------------------------------- */
const missingDemos = [];
function scanDemos(dir, label) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir).sort()) {
    if (name.endsWith(".demo.tsx")) {
      const expected = name.replace(/\.demo\.tsx$/, ".demo.en.tsx");
      if (!existsSync(join(dir, expected))) missingDemos.push(`${label}/${expected}`);
    }
  }
}
const componentsDir = join(REPO_DIR, "packages/react/src/components");
if (existsSync(componentsDir)) {
  for (const name of readdirSync(componentsDir).sort()) {
    const dir = join(componentsDir, name);
    if (statSync(dir).isDirectory()) scanDemos(dir, `packages/react/src/components/${name}`);
  }
}
scanDemos(join(APP_DIR, "components/pattern-demos"), "apps/docs/components/pattern-demos");

/* Built HTML checks (--out) ------------------------------------------------ */
const SKIP_TAGS = new Set(["script", "style", "noscript", "template", "svg", "head"]);
const BLOCK_TAGS = new Set([
  "br",
  "button",
  "dd",
  "div",
  "dl",
  "dt",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "li",
  "main",
  "nav",
  "ol",
  "p",
  "section",
  "td",
  "th",
  "tr",
  "ul",
]);
const CJK = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;

function visibleText(html) {
  const document = parse(html);
  const parts = [];
  const visit = (node) => {
    if (!node) return;
    if (node.nodeName === "#text") {
      parts.push(node.value ?? "");
      return;
    }
    if (SKIP_TAGS.has(node.nodeName)) return;
    const attrs = node.attrs ?? [];
    if (attrs.some((attr) => attr.name === "hidden")) return;
    if (attrs.some((attr) => attr.name === "aria-hidden" && attr.value === "true")) return;
    if (BLOCK_TAGS.has(node.nodeName)) parts.push(" ");
    for (const child of node.childNodes ?? []) visit(child);
    if (BLOCK_TAGS.has(node.nodeName)) parts.push(" ");
  };
  visit(document);
  return parts.join("").replace(/\s+/g, " ").trim();
}

const built = {
  outDir: outDir ? relative(process.cwd(), outDir) || "." : null,
  enPages: 0,
  zhPages: 0,
  enCjkViolations: [],
  zhMissingCjk: [],
  zhMissingPages: [],
  mismatches: [],
};

if (outDir) {
  if (!existsSync(outDir)) {
    errors.push(`--out directory does not exist: ${outDir}`);
  } else {
    const routes = JSON.parse(readFileSync(join(CONTENT_DIR, "en/routes.json"), "utf8")).routes;
    for (const logical of Object.keys(routes)) {
      const enHtmlPath =
        logical === "/" ? join(outDir, "index.html") : join(outDir, logical.slice(1), "index.html");
      const zhHtmlPath =
        logical === "/"
          ? join(outDir, "zh", "index.html")
          : join(outDir, "zh", logical.slice(1), "index.html");
      if (!existsSync(enHtmlPath)) {
        built.mismatches.push(`missing en HTML for ${logical}`);
      } else {
        built.enPages += 1;
        const text = visibleText(readFileSync(enHtmlPath, "utf8"));
        if (text.length === 0) built.mismatches.push(`empty en HTML for ${logical}`);
        const cjk = text.match(new RegExp(CJK.source, "g"));
        if (cjk) {
          built.enCjkViolations.push({
            path: logical,
            count: cjk.length,
            sample: [...new Set(cjk)].slice(0, 12).join(""),
          });
        }
      }
      if (!existsSync(zhHtmlPath)) {
        built.zhMissingPages.push(logical);
        built.mismatches.push(`missing zh HTML for ${logical}`);
      } else {
        built.zhPages += 1;
        const text = visibleText(readFileSync(zhHtmlPath, "utf8"));
        if (text.length === 0) built.mismatches.push(`empty zh HTML for ${logical}`);
        if (!CJK.test(text)) built.zhMissingCjk.push(logical);
      }
    }
  }
}

/* Report ------------------------------------------------------------------- */
const totalPlaceholders = Object.values(placeholderCounts).reduce((sum, count) => sum + count, 0);
console.log("Translation parity report (content/en vs content/zh-CN)");
for (const name of filesByLocale.en) {
  const key = name;
  const placeholders = placeholderCounts[key] ?? 0;
  const strings = stringCounts[key] ?? 0;
  console.log(
    `  ${name.padEnd(22)} ${String(placeholders).padStart(4)} TODO_EN / ${String(strings).padStart(4)} strings`,
  );
}
console.log(`  total TODO_EN placeholders: ${totalPlaceholders}`);
console.log(
  `  missing English demo modules: ${missingDemos.length}` +
    (missingDemos.length > 0 ? ` (first: ${missingDemos.slice(0, 3).join(", ")})` : ""),
);
if (outDir) {
  console.log(
    `Built HTML parity (${built.outDir}): en pages ${built.enPages}, zh pages ${built.zhPages}; ` +
      `en pages with CJK ${built.enCjkViolations.length}, zh pages without CJK ${built.zhMissingCjk.length}`,
  );
  for (const item of built.enCjkViolations) {
    console.log(
      `  en CJK: ${item.path} (${item.count} chars; sample: ${JSON.stringify(item.sample)})`,
    );
  }
  for (const route of built.zhMissingCjk) console.log(`  zh missing CJK: ${route}`);
  for (const problem of built.mismatches) console.log(`  built: ${problem}`);
}

let failed = false;
if (errors.length > 0) {
  failed = true;
  console.error(`\nStructure/content errors (${errors.length}):`);
  for (const error of errors.slice(0, 60)) console.error(`  - ${error}`);
  if (errors.length > 60) console.error(`  … ${errors.length - 60} more`);
}
if (totalPlaceholders > 0) {
  failed = true;
  console.error(`\n${totalPlaceholders} TODO_EN placeholder(s) remain in content/en.`);
}
if (missingDemos.length > 0) {
  failed = true;
  console.error(`\n${missingDemos.length} English demo module(s) are missing.`);
}
if (outDir) {
  if (
    built.mismatches.length > 0 ||
    built.enCjkViolations.length > 0 ||
    built.zhMissingCjk.length > 0
  ) {
    failed = true;
    console.error("\nBuilt HTML parity check failed.");
  }
}
if (failed) process.exit(1);
console.log("\nTranslation parity gate passed: no TODO_EN, no missing demos, structure identical.");
if (outDir) console.log("Built English HTML is free of CJK and Chinese pages are at full parity.");
