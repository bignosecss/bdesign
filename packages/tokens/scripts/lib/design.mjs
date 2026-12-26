/**
 * DESIGN.md -> token model -> generated files.
 *
 * The document follows the open DESIGN.md specification: markdown prose plus YAML
 * design tokens in the front matter and in fenced blocks inside their sections.
 * This module is pure: it reads DESIGN.md and returns file contents as strings.
 * `build.mjs` writes them; `check.mjs` compares them against what is on disk.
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

const ALLOWED_TOP_LEVEL = new Set([
  "version",
  "name",
  "description",
  "omitted",
  "colors",
  "typography",
  "spacing",
  "rounded",
  "motion",
  "components",
]);

const REQUIRED_SECTIONS = ["colors", "typography", "spacing", "rounded", "motion", "components"];

const TYPOGRAPHY_FIELDS = ["fontFamily", "fontSize", "fontWeight", "lineHeight"];

/** Stable typography role set: DESIGN.md prose and this list change together. */
export const TYPOGRAPHY_ROLES = [
  "display-lg",
  "headline-xl",
  "headline-lg",
  "headline-md",
  "headline-sm",
  "body-lg",
  "body-md",
  "body-sm",
  "label-lg",
  "label-md",
  "label-sm",
  "caption",
  "code",
];

const FONT_SIZE_RE = /^(?:\d+(?:\.\d+)?|\.\d+)px$/;
const EM_VALUE_RE = /^-?(?:\d+(?:\.\d+)?|\.\d+)em$/;
const LINE_HEIGHT_MIN = 1;
const LINE_HEIGHT_MAX = 2;
const LETTER_SPACING_MIN = -0.1;
const LETTER_SPACING_MAX = 0.1;

const COMPONENT_PROPERTIES = {
  backgroundColor: "bg",
  textColor: "fg",
  rounded: "radius",
  padding: "padding",
  size: "size",
  height: "height",
  width: "width",
  boxShadow: "shadow",
};

const HEX_RE = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const COLOR_FN_RE = /^(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color-mix)\(/i;

/* -------------------------------------------------------------------------- */
/* Reading and parsing                                                        */
/* -------------------------------------------------------------------------- */

export function readDesign() {
  return readFileSync(DESIGN_PATH, "utf8");
}

export function parseDesign(md) {
  const tokens = {};
  const advisories = [];

  const merge = (parsed, origin) => {
    if (!parsed || typeof parsed !== "object") return;
    for (const [key, value] of Object.entries(parsed)) {
      if (!ALLOWED_TOP_LEVEL.has(key)) {
        throw new Error(
          `${origin}: unknown top-level key "${key}" (not part of the DESIGN.md schema)`,
        );
      }
      if (Object.hasOwn(tokens, key)) {
        throw new Error(`token section "${key}" is defined more than once`);
      }
      tokens[key] = value;
    }
  };

  const frontMatter = md.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (frontMatter) {
    let parsed;
    try {
      parsed = YAML.parse(frontMatter[1]);
    } catch (error) {
      throw new Error(`DESIGN.md front matter is invalid: ${error.message}`);
    }
    merge(parsed, "front matter");
  }

  const blocks = [...md.matchAll(/```yaml\r?\n([\s\S]*?)```/g)].map((match) => match[1]);
  blocks.forEach((block, index) => {
    let parsed;
    try {
      parsed = YAML.parse(block);
    } catch (error) {
      throw new Error(`DESIGN.md yaml block #${index + 1} is invalid: ${error.message}`);
    }
    merge(parsed, `yaml block #${index + 1}`);
  });

  if (typeof tokens.name !== "string" || tokens.name.trim() === "") {
    throw new Error('DESIGN.md must define a "name" in the front matter or a yaml block');
  }
  for (const section of REQUIRED_SECTIONS) {
    if (!Object.hasOwn(tokens, section)) {
      throw new Error(`DESIGN.md is missing the "${section}" section`);
    }
  }

  for (const [name, spec] of Object.entries(tokens.typography)) {
    for (const field of TYPOGRAPHY_FIELDS) {
      if (!Object.hasOwn(spec, field)) {
        throw new Error(`typography.${name} is missing "${field}"`);
      }
    }
    if (
      Object.hasOwn(spec, "letterSpacing") &&
      (typeof spec.letterSpacing !== "string" || !EM_VALUE_RE.test(spec.letterSpacing))
    ) {
      throw new Error(
        `typography.${name}.letterSpacing must be an em value (e.g. -0.02em), got ${JSON.stringify(spec.letterSpacing)}`,
      );
    }
  }
  if (!Object.hasOwn(tokens.typography, "body-md")) {
    throw new Error('typography must define "body-md" (it supplies the interface font)');
  }
  if (!Object.hasOwn(tokens.typography, "code")) {
    throw new Error('typography must define "code" (it supplies the monospace font)');
  }

  for (const [name, props] of Object.entries(tokens.components)) {
    for (const [property, value] of Object.entries(props)) {
      if (!Object.hasOwn(COMPONENT_PROPERTIES, property)) {
        advisories.push(`components.${name}.${property} is not a documented component property`);
      }
      if (value === null || value === undefined) {
        throw new Error(`components.${name}.${property} has no value`);
      }
    }
  }

  return { tokens, advisories };
}

export function flatten(node, prefix = [], out = []) {
  for (const [key, value] of Object.entries(node)) {
    const segments = [...prefix, key];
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
    if (!Object.hasOwn(current, segment)) return undefined;
    current = current[segment];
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

/** Convert any CSS color to an oklch() string with five decimal places. */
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
/* Token layout and CSS names                                                 */
/* -------------------------------------------------------------------------- */

/** Split colors into the mode-agnostic palette and the two adaptive maps. */
export function colorScopes(tokens) {
  const palette = {};
  for (const [key, value] of Object.entries(tokens.colors)) {
    if (key === "light" || key === "dark") continue;
    palette[key] = value;
  }
  return {
    palette: flatten(palette, ["colors"]),
    light: flatten(tokens.colors.light, ["colors", "light"]),
    dark: flatten(tokens.colors.dark, ["colors", "dark"]),
  };
}

export function paletteVar(segments) {
  return `--${segments.slice(1).join("-")}`;
}

export function roleVar(segments) {
  return `--${segments.slice(2).join("-")}`;
}

export function componentVar(segments) {
  const [, component, property] = segments;
  const short = COMPONENT_PROPERTIES[property];
  return `--${component}-${short ?? property.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()}`;
}

function refVar(ref) {
  const inner = ref.slice(1, -1).trim();
  const parts = inner.split(".");
  if (parts[0] === "colors") {
    // A component token points at the light schema path; runtime CSS resolves the
    // same role variable in both modes.
    const rest = parts[1] === "light" || parts[1] === "dark" ? parts.slice(2) : parts.slice(1);
    return `--${rest.join("-")}`;
  }
  if (parts[0] === "rounded") {
    return `--rounded-${parts.slice(1).join("-")}`;
  }
  throw new Error(`unsupported token reference {${inner}}`);
}

function resolveColorValue(value, tokens, mode = "light") {
  if (typeof value !== "string") return null;
  const ref = value.match(/^\{([^}]+)\}$/);
  if (ref) {
    const inner = ref[1];
    let refMode = mode;
    let rolePath = inner.startsWith("colors.") ? inner.slice("colors.".length) : "";
    if (rolePath.startsWith("light.")) {
      refMode = "light";
      rolePath = rolePath.slice("light.".length);
    } else if (rolePath.startsWith("dark.")) {
      refMode = "dark";
      rolePath = rolePath.slice("dark.".length);
    }
    if (rolePath.startsWith("brand.")) rolePath = "";
    let leaf = rolePath ? findLeaf(tokens.colors[refMode], rolePath) : undefined;
    if (leaf === undefined) leaf = findLeaf(tokens, inner);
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

/**
 * Validate typography role specs and the stable role set. Returns human-readable
 * errors so `check.mjs` can report every problem instead of stopping at the first.
 */
export function validateTypography(tokens) {
  const errors = [];
  const typography = tokens?.typography;
  if (!typography || typeof typography !== "object" || Array.isArray(typography)) {
    return ["typography section is missing or not an object"];
  }

  const names = Object.keys(typography);
  if (names.length !== TYPOGRAPHY_ROLES.length) {
    errors.push(
      `typography defines ${names.length} roles; expected ${TYPOGRAPHY_ROLES.length} stable roles (${TYPOGRAPHY_ROLES.join(", ")})`,
    );
  }
  for (const role of TYPOGRAPHY_ROLES) {
    if (!Object.hasOwn(typography, role)) {
      errors.push(`typography is missing stable role "${role}"`);
    }
  }
  for (const name of names) {
    if (!TYPOGRAPHY_ROLES.includes(name)) {
      errors.push(
        `typography defines unexpected role "${name}" — update DESIGN.md prose and TYPOGRAPHY_ROLES together`,
      );
    }
  }

  for (const [name, spec] of Object.entries(typography)) {
    if (!spec || typeof spec !== "object") continue;

    const fontSize = spec.fontSize;
    if (
      typeof fontSize !== "string" ||
      !FONT_SIZE_RE.test(fontSize) ||
      Number.parseFloat(fontSize) <= 0
    ) {
      errors.push(
        `typography.${name}.fontSize must be a px length (got ${JSON.stringify(fontSize)})`,
      );
    }

    const lineHeight = spec.lineHeight;
    if (
      typeof lineHeight !== "number" ||
      !Number.isFinite(lineHeight) ||
      lineHeight < LINE_HEIGHT_MIN ||
      lineHeight > LINE_HEIGHT_MAX
    ) {
      errors.push(
        `typography.${name}.lineHeight must be a unitless number between ${LINE_HEIGHT_MIN} and ${LINE_HEIGHT_MAX} (got ${JSON.stringify(lineHeight)})`,
      );
    }

    const fontWeight = spec.fontWeight;
    const validWeight =
      typeof fontWeight === "number" &&
      Number.isInteger(fontWeight) &&
      fontWeight >= 100 &&
      fontWeight <= 900;
    if (!validWeight) {
      errors.push(
        `typography.${name}.fontWeight must be a numeric weight from 100 to 900 (got ${JSON.stringify(fontWeight)})`,
      );
    } else if (/^(?:display|headline)-/.test(name) && fontWeight !== 700) {
      errors.push(`typography.${name}.fontWeight must be 700 (display and headline roles are 700)`);
    } else if (/^body-/.test(name) && fontWeight !== 400) {
      errors.push(`typography.${name}.fontWeight must be 400 (body roles are 400)`);
    } else if (/^label-/.test(name)) {
      const expected = name === "label-sm" ? 600 : 500;
      if (fontWeight !== expected) {
        errors.push(`typography.${name}.fontWeight must be ${expected} (${name} is ${expected})`);
      }
    } else if (name === "caption" && fontWeight !== 600) {
      errors.push(`typography.${name}.fontWeight must be 600 (caption is 600)`);
    } else if (name === "code" && fontWeight !== 400) {
      errors.push(`typography.${name}.fontWeight must be 400 (code is 400)`);
    }

    if (spec.letterSpacing !== undefined) {
      const raw = spec.letterSpacing;
      if (typeof raw !== "string" || !EM_VALUE_RE.test(raw)) {
        errors.push(
          `typography.${name}.letterSpacing must be an em value such as -0.02em (got ${JSON.stringify(raw)})`,
        );
      } else {
        const em = Number.parseFloat(raw);
        if (em < LETTER_SPACING_MIN || em > LETTER_SPACING_MAX) {
          errors.push(
            `typography.${name}.letterSpacing must be within ${LETTER_SPACING_MIN}em to ${LETTER_SPACING_MAX}em (got ${JSON.stringify(raw)})`,
          );
        }
      }
    }
  }

  return errors;
}

/* -------------------------------------------------------------------------- */
/* CSS generation                                                             */
/* -------------------------------------------------------------------------- */

const HEADER = `/* GENERATED FILE - do not edit.
 * Source: DESIGN.md
 * Regenerate: pnpm --filter @pterosaurscannotfly/bdesign build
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
  const { palette, light, dark } = colorScopes(tokens);
  const components = flatten(tokens.components, ["components"]);

  const root = [];
  root.push("  /* Palette */");
  for (const leaf of palette) {
    root.push(`  ${paletteVar(leaf.segments)}: ${cssValue(leaf.value, knownVars, leaf.path)};`);
  }

  root.push("", "  /* Semantic roles - light */");
  for (const leaf of light) {
    root.push(`  ${roleVar(leaf.segments)}: ${cssValue(leaf.value, knownVars, leaf.path)};`);
  }

  root.push("", "  /* Component tokens */");
  for (const leaf of components) {
    root.push(`  ${componentVar(leaf.segments)}: ${cssValue(leaf.value, knownVars, leaf.path)};`);
  }

  root.push("", "  /* Rounded */");
  for (const [name, value] of Object.entries(tokens.rounded)) {
    root.push(`  --rounded-${name}: ${value};`);
  }

  root.push("", "  /* Typography */");
  for (const [name, spec] of Object.entries(tokens.typography)) {
    root.push(`  --text-${name}: ${spec.fontSize};`);
    root.push(`  --text-${name}--line-height: ${spec.lineHeight};`);
    root.push(`  --text-${name}--font-weight: ${spec.fontWeight};`);
    if (spec.letterSpacing) root.push(`  --text-${name}--letter-spacing: ${spec.letterSpacing};`);
  }
  root.push(`  --font-sans: ${tokens.typography["body-md"].fontFamily};`);
  root.push(`  --font-mono: ${tokens.typography.code.fontFamily};`);

  root.push("", "  /* Spacing */");
  for (const [name, value] of Object.entries(tokens.spacing)) {
    root.push(`  --spacing-${name}: ${value};`);
  }

  root.push("", "  /* Motion */");
  for (const [name, spec] of Object.entries(tokens.motion)) {
    root.push(`  --motion-${name}-duration: ${spec.duration};`);
    root.push(`  --motion-${name}-delay: ${spec.delay};`);
    root.push(`  --motion-${name}-timing-function: ${spec.timingFunction};`);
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
  /* Semantic roles - dark */
${darkLines.join("\n")}
}
`;
}

function generateTailwind(tokens) {
  const { light } = colorScopes(tokens);
  const components = flatten(tokens.components, ["components"]);
  const lines = [];

  lines.push("  /* Semantic color utilities */");
  for (const leaf of light) {
    const utility = leaf.segments.slice(2).join("-");
    lines.push(`  --color-${utility}: var(${roleVar(leaf.segments)});`);
  }

  lines.push("", "  /* Component color utilities */");
  for (const leaf of components) {
    const property = leaf.segments[2];
    if (property !== "backgroundColor" && property !== "textColor") continue;
    lines.push(
      `  --color-${leaf.segments[1]}-${COMPONENT_PROPERTIES[property]}: var(${componentVar(leaf.segments)});`,
    );
  }

  lines.push("", "  /* Rounded */");
  for (const name of Object.keys(tokens.rounded)) {
    lines.push(`  --radius-${name}: var(--rounded-${name});`);
  }

  lines.push("", "  /* Typography */");
  for (const [name, spec] of Object.entries(tokens.typography)) {
    lines.push(`  --text-${name}: ${spec.fontSize};`);
    lines.push(`  --text-${name}--line-height: ${spec.lineHeight};`);
    lines.push(`  --text-${name}--font-weight: ${spec.fontWeight};`);
    if (spec.letterSpacing) lines.push(`  --text-${name}--letter-spacing: ${spec.letterSpacing};`);
  }
  lines.push(`  --font-sans: ${tokens.typography["body-md"].fontFamily};`);
  lines.push(`  --font-mono: ${tokens.typography.code.fontFamily};`);

  lines.push("", "  /* Elevation */");
  for (const leaf of components) {
    if (leaf.segments[2] !== "boxShadow") continue;
    const suffix = leaf.segments[1].replace(/^elevation-/, "");
    lines.push(`  --shadow-${suffix}: var(${componentVar(leaf.segments)});`);
  }

  lines.push("", "  /* Motion */");
  for (const [name] of Object.entries(tokens.motion)) {
    lines.push(`  --ease-${name}: var(--motion-${name}-timing-function);`);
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

function colorEntries(tokens, leaves, varName, mode) {
  const out = {};
  for (const leaf of leaves) {
    const key =
      varName === paletteVar ? leaf.segments.slice(1).join(".") : leaf.segments.slice(2).join(".");
    const entry = { value: leaf.value, cssVar: varName(leaf.segments) };
    const resolved = resolveColorValue(leaf.value, tokens, mode);
    if (resolved) Object.assign(entry, resolved);
    out[key] = entry;
  }
  return out;
}

function generateJson(tokens, sourceHash) {
  const { palette, light, dark } = colorScopes(tokens);
  const components = flatten(tokens.components, ["components"]);

  const payload = {
    meta: {
      generator: "packages/tokens/scripts/build.mjs",
      source: "DESIGN.md",
      sourceSha256: sourceHash,
      formatVersion: 2,
    },
    colors: {
      palette: colorEntries(tokens, palette, paletteVar, "light"),
      light: colorEntries(tokens, light, roleVar, "light"),
      dark: colorEntries(tokens, dark, roleVar, "dark"),
    },
    typography: tokens.typography,
    spacing: tokens.spacing,
    rounded: tokens.rounded,
    motion: tokens.motion,
    components: {},
  };

  for (const leaf of components) {
    const key = `${leaf.segments[1]}.${COMPONENT_PROPERTIES[leaf.segments[2]] ?? leaf.segments[2]}`;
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
  const { palette, light } = colorScopes(tokens);
  for (const leaf of palette) names.add(paletteVar(leaf.segments));
  for (const leaf of light) names.add(roleVar(leaf.segments));
  for (const leaf of flatten(tokens.components, ["components"]))
    names.add(componentVar(leaf.segments));
  for (const name of Object.keys(tokens.rounded)) names.add(`--rounded-${name}`);
  for (const [name, spec] of Object.entries(tokens.typography)) {
    names.add(`--text-${name}`);
    names.add(`--text-${name}--line-height`);
    names.add(`--text-${name}--font-weight`);
    if (spec.letterSpacing !== undefined) names.add(`--text-${name}--letter-spacing`);
  }
  names.add("--font-sans");
  names.add("--font-mono");
  for (const name of Object.keys(tokens.spacing)) names.add(`--spacing-${name}`);
  for (const name of Object.keys(tokens.motion)) {
    names.add(`--motion-${name}-duration`);
    names.add(`--motion-${name}-delay`);
    names.add(`--motion-${name}-timing-function`);
  }
  return [...names].sort();
}

function generateDts(tokens) {
  const names = collectVarNames(tokens);
  const union = names.map((name) => `  | ${JSON.stringify(name)}`).join("\n");
  return `// GENERATED FILE - do not edit.
// Source: DESIGN.md
// Regenerate: pnpm --filter @pterosaurscannotfly/bdesign build

export type Token =
${union};

export declare const tokens: readonly Token[];

export declare const colorTokens: readonly Token[];
`;
}

/* -------------------------------------------------------------------------- */
/* Entry point                                                                */
/* -------------------------------------------------------------------------- */

export function generate(md = readDesign()) {
  const { tokens, advisories } = parseDesign(md);
  const sourceHash = createHash("sha256").update(md).digest("hex");

  const { palette, light, dark } = colorScopes(tokens);
  const components = flatten(tokens.components, ["components"]);

  assertParity(light, dark);

  const knownVars = new Set([
    ...palette.map((leaf) => paletteVar(leaf.segments)),
    ...light.map((leaf) => roleVar(leaf.segments)),
    ...components.map((leaf) => componentVar(leaf.segments)),
    ...Object.keys(tokens.rounded).map((name) => `--rounded-${name}`),
  ]);

  for (const leaf of [...palette, ...light, ...dark]) assertRoundTrip(leaf);

  const json = generateJson(tokens, sourceHash);

  return {
    tokens,
    palette,
    light,
    dark,
    components,
    advisories,
    json,
    files: {
      "styles.css": generateStyles(tokens, knownVars),
      "tailwind.css": generateTailwind(tokens),
      "tokens.json": `${JSON.stringify(json, null, 2)}\n`,
      "tokens.d.ts": generateDts(tokens),
    },
  };
}
