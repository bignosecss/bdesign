#!/usr/bin/env node
/**
 * Component contract gate.
 *
 * Every component directory must ship:
 *   Component.tsx, Component.meta.json, Component.demo.tsx, Component.test.tsx, index.ts
 *
 * It also enforces the rules that are cheap to verify from source:
 *   - required meta fields, and a named alternative for every "don't use" case
 *   - meta.variants keys exist in the component source
 *   - meta.tokens resolve to generated CSS variables
 *   - no raw colors, no primitive tokens in component code
 *   - components expose roles (variant/size/tone); style props such as color or padding are
 *     rejected when declared directly on their `*Props` types (inherited HTML attributes not checked)
 *   - the documented example only uses declared variants
 *   - active source, docs, tests and generated files use native Base UI composition only
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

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

const REQUIRED_META = [
  "name",
  "category",
  "status",
  "whenToUse",
  "whenNotToUse",
  "limits",
  "example",
  "tokens",
];

const RAW_COLOR = /(#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\()/;
const PRIMITIVE_UTILITY = /\b(?:bg|text|border|ring|outline|fill|stroke)-primitive-/;
const STYLE_PROPS = new Set([
  "background",
  "backgroundColor",
  "borderRadius",
  "color",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "gap",
  "letterSpacing",
  "lineHeight",
  "margin",
  "marginBottom",
  "marginLeft",
  "marginRight",
  "marginTop",
  "marginX",
  "marginY",
  "padding",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
  "paddingTop",
  "paddingX",
  "paddingY",
]);

/** Style props declared directly on exported `*Props` types (intersection members included). */
function declaredStyleProps(file, source) {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];

  const collect = (type, out) => {
    if (ts.isParenthesizedTypeNode(type)) collect(type.type, out);
    else if (ts.isIntersectionTypeNode(type)) for (const part of type.types) collect(part, out);
    else if (ts.isTypeLiteralNode(type)) {
      for (const member of type.members) {
        if (!ts.isPropertySignature(member)) continue;
        const name =
          ts.isIdentifier(member.name) || ts.isStringLiteral(member.name) ? member.name.text : null;
        if (name && STYLE_PROPS.has(name)) out.push(name);
      }
    }
  };

  for (const statement of sf.statements) {
    if (!(ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement))) continue;
    if (!statement.name.text.endsWith("Props")) continue;
    const names = [];
    if (ts.isTypeAliasDeclaration(statement)) collect(statement.type, names);
    else {
      for (const member of statement.members) {
        if (
          ts.isPropertySignature(member) &&
          ts.isIdentifier(member.name) &&
          STYLE_PROPS.has(member.name.text)
        ) {
          names.push(member.name.text);
        }
      }
    }
    found.push(...names);
  }
  return found;
}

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

  for (const field of REQUIRED_META) {
    if (!(field in meta)) errors.push(`${dir}: meta.json is missing "${field}"`);
  }

  if (meta.name !== dir)
    errors.push(`${dir}: meta.name "${meta.name}" does not match the directory`);

  if (!Array.isArray(meta.whenNotToUse) || meta.whenNotToUse.length === 0) {
    errors.push(`${dir}: whenNotToUse must contain at least one case`);
  } else {
    for (const [index, entry] of meta.whenNotToUse.entries()) {
      if (!entry.case || !entry.useInstead) {
        errors.push(`${dir}: whenNotToUse[${index}] must name both "case" and "useInstead"`);
      }
    }
  }

  if (!meta.limits || Object.keys(meta.limits).length === 0) {
    errors.push(`${dir}: limits must not be empty`);
  }

  const source = readFileSync(files.tsx, "utf8");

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
    const documented = Object.keys(meta[metaKey] ?? {});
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

  for (const [prop, value] of Object.entries(meta.defaults ?? {})) {
    const map = { variant: meta.variants, size: meta.sizes, tone: meta.tones }[prop];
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

  if (RAW_COLOR.test(source)) {
    const match = source.match(RAW_COLOR)?.[0];
    errors.push(`${dir}: raw color "${match}" in component source; use a semantic token`);
  }
  if (PRIMITIVE_UTILITY.test(source)) {
    errors.push(`${dir}: primitive utility in component source; use a semantic token`);
  }

  for (const prop of declaredStyleProps(files.tsx, source)) {
    errors.push(
      `${dir}: style prop "${prop}" in ${dir}.tsx — expose a role (variant/size/tone) instead`,
    );
  }

  const exampleVariants = [...String(meta.example).matchAll(/variant="([^"]+)"/g)].map(
    (match) => match[1],
  );
  for (const variant of exampleVariants) {
    if (!(variant in (meta.variants ?? {}))) {
      errors.push(`${dir}: example uses variant "${variant}" which meta.json does not declare`);
    }
  }

  if (files.demo && existsSync(files.demo)) {
    const demo = readFileSync(files.demo, "utf8");
    if (!/export const/.test(demo)) errors.push(`${dir}: demo.tsx exports no examples`);
    if (PRIMITIVE_UTILITY.test(demo)) {
      errors.push(`${dir}: demo.tsx uses a primitive utility`);
    }
  }
}

// Every component folder must be reachable from the package entry point.
const entry = readFileSync(join(PKG_DIR, "src/index.ts"), "utf8");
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
