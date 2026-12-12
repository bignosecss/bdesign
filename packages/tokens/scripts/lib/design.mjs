/**
 * DESIGN.md -> token model -> generated files.
 *
 * This module is pure: it reads DESIGN.md and returns file contents as strings.
 * `build.mjs` writes them; `check.mjs` compares them against what is on disk.
 * Keeping both callers on the same function is what makes the freshness check
 * meaningful.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Color from "colorjs.io";
import YAML from "yaml";

const HERE = dirname(fileURLToPath(import.meta.url));

export const ROOT = join(HERE, "../../../..");
export const SRC_DIR = join(ROOT, "packages/tokens/src");
export const DESIGN_PATH = join(ROOT, "DESIGN.md");
export const GENERATED_FILES = ["styles.css", "tailwind.css", "tokens.json", "tokens.d.ts"];

const REQUIRED_SECTIONS = [
  "colors",
  "aliases",
  "typography",
  "spacing",
  "radius",
  "shadow",
  "motion",
  "components",
];

const HEX_RE = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const COLOR_FN_RE = /^(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i;

/* -------------------------------------------------------------------------- */
/* Reading and parsing                                                        */
/* -------------------------------------------------------------------------- */

export function readDesign() {
  return readFileSync(DESIGN_PATH, "utf8");
}

export function parseDesign(md) {
  const blocks = [...md.matchAll(/```yaml\r?\n([\s\S]*?)```/g)].map((match) => match[1]);
  if (blocks.length === 0) {
    throw new Error("DESIGN.md contains no ```yaml token blocks");
  }

  const tokens = {};
  blocks.forEach((block, index) => {
    let parsed;
    try {
      parsed = YAML.parse(block);
    } catch (error) {
      throw new Error(`DESIGN.md yaml block #${index + 1} is invalid: ${error.message}`);
    }
    if (!parsed || typeof parsed !== "object") {
      throw new Error(`DESIGN.md yaml block #${index + 1} is empty`);
    }
    for (const [key, value] of Object.entries(parsed)) {
      if (Object.hasOwn(tokens, key)) {
        throw new Error(`duplicate token section "${key}" in DESIGN.md`);
      }
      tokens[key] = value;
    }
  });

  for (const section of REQUIRED_SECTIONS) {
    if (!Object.hasOwn(tokens, section)) {
      throw new Error(`DESIGN.md is missing the "${section}" section`);
    }
  }
  return tokens;
}

export function flatten(node, prefix = [], out = []) {
  for (const [key, value] of Object.entries(node)) {
    const segments = key === "DEFAULT" ? prefix : [...prefix, key];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      flatten(value, segments, out);
    } else {
      out.push({ path: segments.join("."), segments, value });
    }
  }
  return out;
}

export function findLeaf(tokens, dottedPath) {
  let current = tokens;
  for (const segment of dottedPath.split(".")) {
    if (current == null || typeof current !== "object") return undefined;
    if (Object.hasOwn(current, segment)) current = current[segment];
    else return undefined;
  }
  if (current && typeof current === "object" && Object.hasOwn(current, "DEFAULT")) {
    return current.DEFAULT;
  }
  return current;
}

/* -------------------------------------------------------------------------- */
/* Color helpers                                                              */
/* -------------------------------------------------------------------------- */

export function isColor(raw) {
  return typeof raw === "string" && (HEX_RE.test(raw) || COLOR_FN_RE.test(raw));
}

function fmt(number) {
  const rounded = Math.round(number * 1e5) / 1e5;
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

/** Convert any CSS color to an oklch() string with 5 decimal places. */
export function toOklch(raw) {
  const color = new Color(raw).to("oklch");
  const [lightness, chroma, hue] = color.coords;
  const parts = [
    `${fmt((Number.isFinite(lightness) ? lightness : 0) * 100)}%`,
    fmt(Number.isFinite(chroma) ? chroma : 0),
    fmt(Number.isFinite(hue) ? hue : 0),
  ];
  if (color.alpha < 1) parts.push(`/ ${fmt(color.alpha)}`);
  return `oklch(${parts.join(" ")})`;
}

export function normalizeHex(raw) {
  const rgb = new Color(raw).to("srgb").coords;
  const bytes = rgb.map((value) => {
    const clamped = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
    return Math.round(clamped * 255);
  });
  return `#${bytes.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

export function oklchToHex(oklch) {
  return normalizeHex(oklch);
}

export function hasAlpha(raw) {
  return new Color(raw).alpha < 1;
}

/* -------------------------------------------------------------------------- */
/* CSS variable names                                                         */
/* -------------------------------------------------------------------------- */

export function primitiveVar(segments) {
  return `--primitive-${segments.slice(2).join("-")}`;
}

export function roleVar(segments) {
  return `--${segments.slice(2).join("-")}`;
}

export function componentVar(segments) {
  return `--${segments.slice(1).join("-")}`;
}

function refVar(ref) {
  const inner = ref.slice(1, -1).trim();
  if (inner.startsWith("colors.primitives.")) {
    return `--primitive-${inner.slice("colors.primitives.".length).replaceAll(".", "-")}`;
  }
  if (inner.startsWith("colors.light.") || inner.startsWith("colors.dark.")) {
    throw new Error(`token reference {${inner}} must target a role, not a mode`);
  }
  if (inner.startsWith("colors.")) {
    return `--${inner.slice("colors.".length).replaceAll(".", "-")}`;
  }
  throw new Error(`unsupported token reference {${inner}}`);
}

function resolveColorValue(value, tokens, mode = "light") {
  if (typeof value !== "string") return null;
  const ref = value.match(/^\{([^}]+)\}$/);
  if (ref) {
    const inner = ref[1];
    const leaf = inner.startsWith("colors.primitives.")
      ? findLeaf(tokens, inner)
      : findLeaf(tokens.colors[mode], inner.slice("colors.".length));
    if (leaf === undefined) throw new Error(`unresolved color reference {${inner}}`);
    return resolveColorValue(leaf, tokens, mode);
  }
  if (!isColor(value)) return null;
  return {
    hex: normalizeHex(value),
    oklch: toOklch(value),
    ...(hasAlpha(value) ? { alpha: new Color(value).alpha } : {}),
  };
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                 */
/* -------------------------------------------------------------------------- */

function assertParity(light, dark) {
  const rolePath = (leaf) => leaf.path.replace(/^colors\.(?:light|dark)\./, "");
  const lightPaths = new Set(light.map(rolePath));
  const darkPaths = new Set(dark.map(rolePath));
  const missingInDark = [...lightPaths].filter((path) => !darkPaths.has(path));
  const missingInLight = [...darkPaths].filter((path) => !lightPaths.has(path));
  if (missingInDark.length || missingInLight.length) {
    const details = [
      ...missingInDark.map((path) => `  dark is missing ${path}`),
      ...missingInLight.map((path) => `  light is missing ${path}`),
    ].join("\n");
    throw new Error(`light/dark role parity failed:\n${details}`);
  }
}

function assertRoundTrip(leaf) {
  if (!isColor(leaf.value) || hasAlpha(leaf.value)) return;
  const oklch = toOklch(leaf.value);
  const back = oklchToHex(oklch);
  const expected = normalizeHex(leaf.value);
  if (back !== expected) {
    throw new Error(
      `round-trip failed for ${leaf.path}: ${leaf.value} -> ${oklch} -> ${back} (expected ${expected})`,
    );
  }
}

export function assertRoundTripAll(generated) {
  for (const leaf of [...generated.primitives, ...generated.light, ...generated.dark]) {
    assertRoundTrip(leaf);
  }
}

/* -------------------------------------------------------------------------- */
/* CSS generation                                                             */
/* -------------------------------------------------------------------------- */

const HEADER = `/* GENERATED FILE - do not edit.
 * Source: DESIGN.md
 * Regenerate: pnpm --filter @bignosecss/bdesign build
 */`;

function cssValue(raw, knownVars, context) {
  if (typeof raw !== "string") return String(raw);
  const ref = raw.match(/^\{([^}]+)\}$/);
  if (ref) {
    const cssVar = refVar(raw);
    if (!knownVars.has(cssVar)) {
      throw new Error(
        `${context}: reference {${ref[1]}} resolves to ${cssVar}, which is not a token`,
      );
    }
    return `var(${cssVar})`;
  }
  if (isColor(raw)) return toOklch(raw);
  return raw;
}

function generateStyles(tokens, knownVars) {
  const primitives = flatten(tokens.colors.primitives, ["colors", "primitives"]);
  const light = flatten(tokens.colors.light, ["colors", "light"]);
  const dark = flatten(tokens.colors.dark, ["colors", "dark"]);
  const components = flatten(tokens.components, ["components"]);

  const root = [];
  root.push("  /* Primitives */");
  for (const leaf of primitives) {
    root.push(`  ${primitiveVar(leaf.segments)}: ${cssValue(leaf.value, knownVars, leaf.path)};`);
  }

  root.push("", "  /* Semantic color roles - light */");
  for (const leaf of light) {
    root.push(`  ${roleVar(leaf.segments)}: ${cssValue(leaf.value, knownVars, leaf.path)};`);
  }

  root.push("", "  /* Component tokens */");
  for (const leaf of components) {
    root.push(`  ${componentVar(leaf.segments)}: ${cssValue(leaf.value, knownVars, leaf.path)};`);
  }

  root.push("", "  /* Legacy aliases (v0.1) */");
  for (const [name, value] of Object.entries(tokens.aliases)) {
    root.push(`  ${name}: ${cssValue(value, knownVars, name)};`);
  }

  root.push("", "  /* Radius */");
  for (const [name, value] of Object.entries(tokens.radius)) {
    root.push(`  --radius-${name}: ${value};`);
  }

  root.push("", "  /* Typography */");
  for (const [name, spec] of Object.entries(tokens.typography.scale)) {
    root.push(`  --text-${name}: ${spec.fontSize};`);
    root.push(`  --text-${name}--line-height: ${spec.lineHeight};`);
    root.push(`  --text-${name}--font-weight: ${spec.fontWeight};`);
  }
  for (const [name, stack] of Object.entries(tokens.typography.family)) {
    root.push(`  --font-${name}: ${stack};`);
  }

  root.push("", "  /* Spacing */");
  for (const [name, value] of Object.entries(tokens.spacing.scale)) {
    root.push(`  --space-${name.replaceAll(".", "-")}: ${value};`);
  }
  for (const leaf of flatten(tokens.spacing.layout)) {
    root.push(`  --layout-${leaf.path.replaceAll(".", "-")}: ${leaf.value};`);
  }

  root.push("", "  /* Elevation */");
  for (const [name, value] of Object.entries(tokens.shadow)) {
    root.push(`  --shadow-${name}: ${value};`);
  }

  root.push("", "  /* Motion */");
  for (const [name, value] of Object.entries(tokens.motion.duration)) {
    root.push(`  --duration-${name}: ${value};`);
  }
  for (const [name, value] of Object.entries(tokens.motion.easing)) {
    root.push(`  --ease-${name}: ${value};`);
  }

  const darkLines = [];
  for (const leaf of dark) {
    darkLines.push(`  ${roleVar(leaf.segments)}: ${cssValue(leaf.value, knownVars, leaf.path)};`);
  }

  return `${HEADER}

:root {
${root.join("\n")}
}

.dark {
  /* Semantic color roles - dark */
${darkLines.join("\n")}
}
`;
}

const COMPONENT_UTILITIES = [
  ["--color-btn-primary-bg", "--button-primary-bg"],
  ["--color-btn-primary-fg", "--button-primary-fg"],
  ["--color-btn-secondary-bg", "--button-secondary-bg"],
  ["--color-btn-secondary-fg", "--button-secondary-fg"],
  ["--color-btn-ghost-fg", "--button-ghost-fg"],
  ["--color-card-bg", "--card-bg"],
  ["--color-card-fg", "--card-fg"],
  ["--color-field-bg", "--input-bg"],
  ["--color-field-fg", "--input-fg"],
  ["--color-field-placeholder", "--input-placeholder"],
];

function isColorAlias(value) {
  return isColor(value) || /^\{colors\..+\}$/.test(value);
}

function generateTailwind(tokens) {
  const light = flatten(tokens.colors.light, ["colors", "light"]);
  const lines = [];

  lines.push("  /* Semantic colors (canonical utilities) */");
  for (const leaf of light) {
    const utility = leaf.segments.slice(2).join("-");
    lines.push(`  --color-${utility}: var(${roleVar(leaf.segments)});`);
  }

  lines.push("", "  /* Legacy color utilities (consumer compatibility) */");
  for (const [name, value] of Object.entries(tokens.aliases)) {
    if (!isColorAlias(value)) continue;
    lines.push(`  --color-${name.replace(/^--/, "")}: var(${name});`);
  }
  lines.push("  --color-outline: var(--border-strong);");
  lines.push("  --color-outline-variant: var(--border-default);");

  lines.push("", "  /* Component color utilities */");
  for (const [utility, cssVar] of COMPONENT_UTILITIES) {
    lines.push(`  ${utility}: var(${cssVar});`);
  }
  for (const leaf of flatten(tokens.components, ["components"])) {
    const utility = leaf.segments.slice(1).join("-");
    lines.push(`  --color-${utility}: var(${componentVar(leaf.segments)});`);
  }

  lines.push("", "  /* Radius */");
  for (const [name, value] of Object.entries(tokens.radius)) {
    lines.push(`  --radius-${name}: ${value};`);
  }

  lines.push("", "  /* Typography */");
  for (const [name, spec] of Object.entries(tokens.typography.scale)) {
    lines.push(`  --text-${name}: ${spec.fontSize};`);
    lines.push(`  --text-${name}--line-height: ${spec.lineHeight};`);
    lines.push(`  --text-${name}--font-weight: ${spec.fontWeight};`);
  }
  for (const [name, stack] of Object.entries(tokens.typography.family)) {
    lines.push(`  --font-${name}: ${stack};`);
  }

  lines.push("", "  /* Elevation */");
  for (const [name, value] of Object.entries(tokens.shadow)) {
    lines.push(`  --shadow-${name}: ${value};`);
  }

  lines.push("", "  /* Motion */");
  for (const [name, value] of Object.entries(tokens.motion.easing)) {
    lines.push(`  --ease-${name}: ${value};`);
  }

  return `${HEADER}

@theme inline {
${lines.join("\n")}
}
`;
}

/* -------------------------------------------------------------------------- */
/* JSON and TypeScript generation                                             */
/* -------------------------------------------------------------------------- */

function colorSection(tokens, scope, leaves) {
  const out = {};
  for (const leaf of leaves) {
    const key = leaf.segments.slice(2).join(".");
    const entry = {
      value: leaf.value,
      cssVar: scope === "primitives" ? primitiveVar(leaf.segments) : roleVar(leaf.segments),
    };
    const resolved = resolveColorValue(leaf.value, tokens, scope === "dark" ? "dark" : "light");
    if (resolved) Object.assign(entry, resolved);
    out[key] = entry;
  }
  return out;
}

function generateJson(tokens, sourceHash) {
  const payload = {
    meta: {
      generator: "packages/tokens/scripts/build.mjs",
      source: "DESIGN.md",
      sourceSha256: sourceHash,
      formatVersion: 1,
    },
    colors: {
      primitives: colorSection(
        tokens,
        "primitives",
        flatten(tokens.colors.primitives, ["colors", "primitives"]),
      ),
      light: colorSection(tokens, "light", flatten(tokens.colors.light, ["colors", "light"])),
      dark: colorSection(tokens, "dark", flatten(tokens.colors.dark, ["colors", "dark"])),
    },
    components: {},
    typography: tokens.typography,
    spacing: tokens.spacing,
    radius: tokens.radius,
    shadow: tokens.shadow,
    motion: tokens.motion,
    aliases: tokens.aliases,
  };

  for (const leaf of flatten(tokens.components, ["components"])) {
    const key = leaf.segments.slice(1).join(".");
    payload.components[key] = {
      value: leaf.value,
      cssVar: componentVar(leaf.segments),
      ...(resolveColorValue(leaf.value, tokens, "light") ?? {}),
    };
  }

  return payload;
}

function collectVarNames(tokens) {
  const names = new Set();
  for (const leaf of flatten(tokens.colors.primitives, ["colors", "primitives"]))
    names.add(primitiveVar(leaf.segments));
  for (const leaf of flatten(tokens.colors.light, ["colors", "light"]))
    names.add(roleVar(leaf.segments));
  for (const leaf of flatten(tokens.components, ["components"]))
    names.add(componentVar(leaf.segments));
  for (const name of Object.keys(tokens.aliases)) names.add(name);
  for (const name of Object.keys(tokens.radius)) names.add(`--radius-${name}`);
  for (const name of Object.keys(tokens.typography.scale)) {
    names.add(`--text-${name}`);
    names.add(`--text-${name}--line-height`);
    names.add(`--text-${name}--font-weight`);
  }
  for (const name of Object.keys(tokens.typography.family)) names.add(`--font-${name}`);
  for (const name of Object.keys(tokens.spacing.scale))
    names.add(`--space-${name.replaceAll(".", "-")}`);
  for (const leaf of flatten(tokens.spacing.layout)) {
    names.add(`--layout-${leaf.path.replaceAll(".", "-")}`);
  }
  for (const name of Object.keys(tokens.shadow)) names.add(`--shadow-${name}`);
  for (const name of Object.keys(tokens.motion.duration)) names.add(`--duration-${name}`);
  for (const name of Object.keys(tokens.motion.easing)) names.add(`--ease-${name}`);
  return [...names].sort();
}

function generateDts(tokens) {
  const names = collectVarNames(tokens);
  const union = names.map((name) => `  | ${JSON.stringify(name)}`).join("\n");
  return `// GENERATED FILE - do not edit.
// Source: DESIGN.md
// Regenerate: pnpm --filter @bignosecss/bdesign build

export type Token =
${union};

export declare const tokens: readonly Token[];

export declare const colorTokens: readonly Token[];
`;
}

/* -------------------------------------------------------------------------- */
/* Entry point                                                                */
/* -------------------------------------------------------------------------- */

export function generate() {
  const md = readDesign();
  const tokens = parseDesign(md);
  const sourceHash = createHash("sha256").update(md).digest("hex");

  const primitives = flatten(tokens.colors.primitives, ["colors", "primitives"]);
  const light = flatten(tokens.colors.light, ["colors", "light"]);
  const dark = flatten(tokens.colors.dark, ["colors", "dark"]);
  const components = flatten(tokens.components, ["components"]);

  assertParity(light, dark);

  const knownVars = new Set([
    ...primitives.map((leaf) => primitiveVar(leaf.segments)),
    ...light.map((leaf) => roleVar(leaf.segments)),
    ...components.map((leaf) => componentVar(leaf.segments)),
  ]);

  const generated = { tokens, primitives, light, dark, components };
  assertRoundTripAll(generated);

  const json = generateJson(tokens, sourceHash);

  return {
    ...generated,
    json,
    files: {
      "styles.css": generateStyles(tokens, knownVars),
      "tailwind.css": generateTailwind(tokens),
      "tokens.json": `${JSON.stringify(json, null, 2)}\n`,
      "tokens.d.ts": generateDts(tokens),
    },
  };
}
