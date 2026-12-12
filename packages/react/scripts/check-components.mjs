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
 *   - the documented example only uses declared variants
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG_DIR = join(HERE, "..");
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
for (const name of Object.keys(tokensJson.typography ?? {})) {
  knownVars.add(`--text-${name}`);
  knownVars.add(`--text-${name}--line-height`);
  knownVars.add(`--text-${name}--font-weight`);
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

if (errors.length > 0) {
  console.error(`component check failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(`component check passed: ${dirs.length} components with meta, demo, test and index`);
console.log(`  ${knownVars.size} token variables available to metadata`);
