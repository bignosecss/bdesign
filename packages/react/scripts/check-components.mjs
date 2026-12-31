#!/usr/bin/env node
/**
 * Component contract gate.
 *
 * Every component directory must ship Component.tsx, Component.meta.json, Component.demo.tsx,
 * Component.test.tsx and index.ts; apps/docs/scripts/check-translations.mjs additionally requires
 * the English sibling Component.demo.en.tsx.
 *
 * It also enforces the rules that are cheap to verify from source:
 *   - meta.json matches scripts/meta.schema.json (required fields, field types, exact key set,
 *     and a named alternative for every "don't use" case), validated by meta-schema.mjs
 *   - meta.name matches the directory
 *   - meta.variants/sizes/tones keys exist in the component source in both directions
 *   - meta.defaults values are documented options and meta.tokens resolve to generated CSS variables
 *   - the documented example only uses declared variants
 *   - active source, docs, tests and generated files use native Base UI composition only
 *
 * Per-file TS/TSX source rules (style props on *Props, raw colors, primitive utilities, raw
 * typography, shape/AI-pattern contracts and motion rules) are enforced by the repo-local ESLint
 * plugin in tools/eslint-plugin-bdesign through `pnpm lint`.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { findLegacyNamespace } from "../../../tools/eslint-plugin-bdesign/lib/api-shape.mjs";
import { validateComponentApi } from "./component-contract.mjs";
import { validateComponentMeta } from "./meta-schema.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG_DIR = join(HERE, "..");
const REPO_DIR = join(PKG_DIR, "../..");
const COMPONENTS_DIR = join(PKG_DIR, "src/components");
const TOKENS_JSON = join(PKG_DIR, "..", "tokens/src/tokens.json");

const errors = [];

// A component that is exported but has no directory here is caught by the export check below.
const dirs = readdirSync(COMPONENTS_DIR).filter((name) =>
  statSync(join(COMPONENTS_DIR, name)).isDirectory(),
);

if (dirs.length === 0) errors.push("no component directories found");

if (!existsSync(TOKENS_JSON)) {
  errors.push("packages/tokens/src/tokens.json is missing — run the token build first");
}

const tokensJson = existsSync(TOKENS_JSON)
  ? JSON.parse(readFileSync(TOKENS_JSON, "utf8"))
  : { components: {}, aliases: {} };

const knownVars = new Set([
  ...Object.values(tokensJson.colors?.palette ?? {}).map((entry) => entry.cssVar),
  ...Object.values(tokensJson.colors?.light ?? {}).map((entry) => entry.cssVar),
  ...Object.values(tokensJson.components ?? {}).map((entry) => entry.cssVar),
]);

for (const name of Object.keys(tokensJson.rounded ?? {})) knownVars.add(`--rounded-${name}`);
for (const [name, spec] of Object.entries(tokensJson.typography ?? {})) {
  knownVars.add(`--text-${name}`);
  knownVars.add(`--text-${name}--line-height`);
  knownVars.add(`--text-${name}--font-weight`);
  if (spec.letterSpacing !== undefined) knownVars.add(`--text-${name}--letter-spacing`);
}
knownVars.add("--font-sans");
knownVars.add("--font-mono");
for (const name of Object.keys(tokensJson.spacing ?? {})) knownVars.add(`--spacing-${name}`);
for (const name of Object.keys(tokensJson.motion ?? {})) {
  knownVars.add(`--motion-${name}-duration`);
  knownVars.add(`--motion-${name}-delay`);
  knownVars.add(`--motion-${name}-timing-function`);
}

const META_SCHEMA = JSON.parse(readFileSync(join(HERE, "meta.schema.json"), "utf8"));
const rootSource = readFileSync(join(PKG_DIR, "src/index.ts"), "utf8");

for (const dir of dirs) {
  const base = join(COMPONENTS_DIR, dir);
  const files = {
    tsx: join(base, `${dir}.tsx`),
    meta: join(base, `${dir}.meta.json`),
    demo: join(base, `${dir}.demo.tsx`),
    test: join(base, `${dir}.test.tsx`),
    index: join(base, "index.ts"),
  };

  for (const [kind, path] of Object.entries(files)) {
    if (!existsSync(path)) errors.push(`${dir}: missing ${kind} file (${path.split("/src/")[1]})`);
  }
  if (!existsSync(files.meta) || !existsSync(files.tsx)) continue;

  let meta;
  try {
    meta = JSON.parse(readFileSync(files.meta, "utf8"));
  } catch (error) {
    errors.push(`${dir}: meta.json is invalid JSON (${error.message})`);
    continue;
  }

  const schemaErrors = validateComponentMeta(meta, META_SCHEMA);
  if (schemaErrors.length > 0) {
    for (const error of schemaErrors) errors.push(`${dir}: meta.json: ${error}`);
    if (meta === null || typeof meta !== "object" || Array.isArray(meta)) continue;
  }

  if (meta.name !== dir)
    errors.push(`${dir}: meta.name "${meta.name}" does not match the directory`);

  const source = readFileSync(files.tsx, "utf8");
  const mapOf = (value) =>
    value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};

  // The documented variant/size/tone sets must match the cva unions exactly.
  // An undocumented value is a bug; a documented value that does not exist is a lie.
  const enumKeys = (prop) => {
    const block = source.match(new RegExp(`${prop}:\\s*\\{([^}]*)\\}`));
    if (!block) return null;
    return [...block[1].matchAll(/(?:^|\n)\s+["']?([A-Za-z][\w-]*)["']?\s*:/g)].map(
      (match) => match[1],
    );
  };

  for (const [prop, metaKey] of [
    ["variant", "variants"],
    ["size", "sizes"],
    ["tone", "tones"],
  ]) {
    const documented = Object.keys(mapOf(meta[metaKey]));
    const fromSource = enumKeys(prop);
    if (fromSource === null) {
      for (const key of documented) {
        const pattern = new RegExp(
          `(^|[\\s"'])${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']?\\s*:`,
        );
        if (!pattern.test(source)) {
          errors.push(`${dir}: ${prop} "${key}" is documented but absent from ${dir}.tsx`);
        }
      }
      continue;
    }
    const actual = new Set(fromSource);
    for (const key of documented) {
      if (!actual.has(key)) {
        errors.push(`${dir}: ${metaKey} documents "${key}" but the source does not define it`);
      }
    }
    for (const key of actual) {
      if (!documented.includes(key)) {
        errors.push(`${dir}: source defines ${prop} "${key}" but ${metaKey} does not document it`);
      }
    }
  }

  for (const [prop, value] of Object.entries(mapOf(meta.defaults))) {
    const map = {
      variant: mapOf(meta.variants),
      size: mapOf(meta.sizes),
      tone: mapOf(meta.tones),
    }[prop];
    if (map && Object.keys(map).length > 0 && !Object.hasOwn(map, value)) {
      errors.push(`${dir}: default ${prop} "${value}" is not a documented option`);
    }
  }

  if (!Array.isArray(meta.tokens) || meta.tokens.length === 0) {
    errors.push(`${dir}: tokens must list at least one CSS variable`);
  } else {
    for (const token of meta.tokens) {
      if (!knownVars.has(token))
        errors.push(`${dir}: token "${token}" is not generated by DESIGN.md`);
    }
  }

  const declaredVariants = mapOf(meta.variants);
  const exampleVariants = [...String(meta.example ?? "").matchAll(/variant="([^"]+)"/g)].map(
    (match) => match[1],
  );
  for (const variant of exampleVariants) {
    if (!Object.hasOwn(declaredVariants, variant)) {
      errors.push(`${dir}: example uses variant "${variant}" which meta.json does not declare`);
    }
  }

  if (files.demo && existsSync(files.demo)) {
    const demo = readFileSync(files.demo, "utf8");
    if (!/export const/.test(demo)) errors.push(`${dir}: demo.tsx exports no examples`);
  }

  if (existsSync(files.index)) {
    const indexSource = readFileSync(files.index, "utf8");
    errors.push(
      ...validateComponentApi({
        componentName: dir,
        moduleSource: source,
        indexSource,
        rootSource,
        meta,
      }),
    );
  }
}

// Every component folder must be reachable from the package entry point.
const entry = rootSource;
for (const dir of dirs) {
  if (!entry.includes(`./components/${dir}`)) {
    errors.push(`${dir}: not exported from src/index.ts`);
  }
}

/* Native composition contract --------------------------------------------- */
const packageJsonPath = join(PKG_DIR, "package.json");
let manifest = null;
try {
  manifest = JSON.parse(readFileSync(packageJsonPath, "utf8"));
} catch (error) {
  errors.push(`packages/react/package.json is unreadable (${error.message})`);
}

if (manifest) {
  const dependencyGroups = [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies",
  ];
  const declaredBaseUi = dependencyGroups.flatMap((group) =>
    Object.keys(manifest[group] ?? {}).filter((name) => name.startsWith("@base-ui")),
  );
  for (const name of declaredBaseUi) {
    if (name !== "@base-ui/react") {
      errors.push(
        `packages/react/package.json: remove Base UI package "${name}" — @base-ui/react is the only supported dependency`,
      );
    }
  }
  if (!manifest.dependencies?.["@base-ui/react"]) {
    errors.push('packages/react/package.json: "dependencies" must declare "@base-ui/react"');
  }
}

const LOCKFILE = join(REPO_DIR, "pnpm-lock.yaml");
if (!existsSync(LOCKFILE)) {
  errors.push("pnpm-lock.yaml is missing");
} else {
  const lockfile = readFileSync(LOCKFILE, "utf8");
  if (lockfile.includes("@base-ui-components")) {
    errors.push("pnpm-lock.yaml: remove stale @base-ui-components entries");
  }
  if (!lockfile.includes("@base-ui/react@")) {
    errors.push("pnpm-lock.yaml: @base-ui/react is not resolved");
  }
}

const REMOVED_HELPERS = [
  "packages/react/src/lib/slot.tsx",
  "packages/react/src/lib/slot.ts",
  "packages/react/src/lib/as-child.ts",
  "packages/react/src/lib/as-child.tsx",
];
for (const relPath of REMOVED_HELPERS) {
  if (existsSync(join(REPO_DIR, relPath))) {
    errors.push(`${relPath}: compatibility helper must stay deleted; use Base UI render`);
  }
}

const LEGACY_API_TOKENS = [
  "asChild",
  "forwardRef",
  "@base-ui-components",
  "lib/slot",
  "lib/as-child",
];
const LEGACY_SCAN_ROOTS = [
  "packages/react/src",
  "apps/docs/app",
  "apps/docs/components",
  "apps/docs/lib",
  "apps/docs/e2e",
  "apps/docs/scripts",
  "docs",
];
const LEGACY_SCAN_FILES = [
  "packages/react/package.json",
  "packages/react/README.md",
  "README.md",
  "README.zh-CN.md",
  "DESIGN.md",
  "AGENTS.md",
  "CLAUDE.md",
  "apps/docs/AGENTS.md",
];
const TEXT_FILE = /\.(?:tsx?|jsx?|mjs|cjs|json|css|md|ya?ml|html)$/;
const SKIPPED_DIRS = new Set([
  "node_modules",
  "dist",
  ".next",
  "out",
  "coverage",
  "test-results",
  "playwright-report",
]);

function repoPath(file) {
  return relative(REPO_DIR, file).split(sep).join("/");
}

function collectTextFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIPPED_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectTextFiles(full, out);
    else if (TEXT_FILE.test(entry.name)) out.push(full);
  }
  return out;
}

const legacyScanFiles = [];
for (const relRoot of LEGACY_SCAN_ROOTS) {
  const full = join(REPO_DIR, relRoot);
  if (existsSync(full)) collectTextFiles(full, legacyScanFiles);
  else errors.push(`${relRoot}: legacy API scan root is missing`);
}
for (const relFile of LEGACY_SCAN_FILES) {
  const full = join(REPO_DIR, relFile);
  if (existsSync(full)) legacyScanFiles.push(full);
  else errors.push(`${relFile}: legacy API scan file is missing`);
}

for (const file of legacyScanFiles) {
  const content = readFileSync(file, "utf8");
  for (const token of LEGACY_API_TOKENS) {
    const index = content.indexOf(token);
    if (index === -1) continue;
    const line = content.slice(0, index).split("\n").length;
    errors.push(`${repoPath(file)}:${line}: legacy composition reference "${token}"`);
  }
}

/* Flat named export contract (DECISIONS D48) -------------------------------- */
const NAMESPACE_SCAN_ROOTS = [
  "packages/react/src",
  "apps/docs/app",
  "apps/docs/components",
  "apps/docs/lib",
  "apps/docs/e2e",
  "apps/docs/content/en",
  "apps/docs/content/zh-CN",
  "apps/docs/content/generated",
];
const NAMESPACE_SCAN_FILES = [
  "packages/react/README.md",
  "README.md",
  "README.zh-CN.md",
  "DESIGN.md",
  "docs/README.md",
  "docs/verification.md",
];
// Historical records keep the old API names so release history stays accurate.
const NAMESPACE_EXEMPT_FILES = new Set([
  "apps/docs/content/en/changelog.json",
  "apps/docs/content/zh-CN/changelog.json",
  // registry.ts mirrors third-party Base UI prop descriptions that name Base UI's own
  // primitives (for example its Select.Root); check-docs.mjs scans only bdesign-owned
  // meta/demo content in the generated registry plus every other generated file.
  "apps/docs/lib/registry.ts",
]);

const namespaceScanFiles = [];
for (const relRoot of NAMESPACE_SCAN_ROOTS) {
  const full = join(REPO_DIR, relRoot);
  if (existsSync(full)) collectTextFiles(full, namespaceScanFiles);
  else errors.push(`${relRoot}: namespace API scan root is missing`);
}
for (const relFile of NAMESPACE_SCAN_FILES) {
  const full = join(REPO_DIR, relFile);
  if (existsSync(full)) namespaceScanFiles.push(full);
  else errors.push(`${relFile}: namespace API scan file is missing`);
}
for (const file of namespaceScanFiles) {
  const rel = repoPath(file);
  if (NAMESPACE_EXEMPT_FILES.has(rel)) continue;
  const content = readFileSync(file, "utf8");
  const seen = new Set();
  for (const finding of findLegacyNamespace(content)) {
    if (seen.has(finding.token)) continue;
    seen.add(finding.token);
    const replacement = finding.replacement
      ? `use flat named export "${finding.replacement}"`
      : "use a flat named export (root Name or NamePart)";
    errors.push(
      `${rel}:${finding.line}: legacy namespace API "${finding.token}" — ${replacement} instead (DECISIONS D48)`,
    );
  }
}

if (errors.length > 0) {
  console.error(`component check failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(`component check passed: ${dirs.length} components with meta, demo, test and index`);
console.log(`  ${knownVars.size} token variables available to metadata`);
console.log(
  `  native composition gate passed: ${legacyScanFiles.length} active files scanned; @base-ui/react declared; removed helpers absent`,
);
console.log(
  `  flat export gate passed: ${dirs.length} component modules match D48 naming; meta.parts, index and root barrel agree; ${namespaceScanFiles.length} active files free of legacy namespace syntax`,
);
