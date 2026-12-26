#!/usr/bin/env node
/**
 * bdesign token gate.
 *
 * Fails when:
 *   - DESIGN.md is structurally invalid or references a missing token
 *   - a color does not round-trip to its authored hex
 *   - light and dark expose different role sets
 *   - a text or UI contrast pair is below WCAG AA
 *   - a semantic role has no prose in DESIGN.md
 *   - typography roles break the stable role set, use a non-px size, non-unitless
 *     line-height, invalid weight or non-em tracking, or a typography role has no
 *     backticked prose outside YAML blocks
 *   - a generated file is missing or stale
 *
 * Reads only the repo; no git required.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  DESIGN_PATH,
  GENERATED_FILES,
  SRC_DIR,
  generate,
  readDesign,
  validateTypography,
} from "./lib/design.mjs";

const errors = [];
const advisories = [];

const fail = (message) => errors.push(message);

let result;
try {
  result = generate();
} catch (error) {
  console.error(`DESIGN.md: ${error.message}`);
  process.exit(1);
}

const design = readDesign();
advisories.push(...result.advisories);

/* -------------------------------------------------------------------------- */
/* 0. Typography schema and role invariants                                   */
/* -------------------------------------------------------------------------- */

for (const message of validateTypography(result.tokens)) fail(message);

/* -------------------------------------------------------------------------- */
/* 1. Generated files are fresh                                               */
/* -------------------------------------------------------------------------- */

for (const file of GENERATED_FILES) {
  const target = join(SRC_DIR, file);
  if (!existsSync(target)) {
    fail(`${file} is missing - run \`pnpm --filter @pterosaurscannotfly/bdesign build\``);
    continue;
  }
  if (readFileSync(target, "utf8") !== result.files[file]) {
    fail(`${file} is stale - run \`pnpm --filter @pterosaurscannotfly/bdesign build\``);
  }
}

/* -------------------------------------------------------------------------- */
/* 2. Prose coverage for every semantic role                                  */
/* -------------------------------------------------------------------------- */

for (const role of Object.keys(result.json.colors.light)) {
  if (!design.includes(`\`${role}\``)) {
    fail(`semantic role "${role}" has no prose in DESIGN.md (add a \`${role}\` bullet)`);
  }
}

const proseOutsideYaml = design
  .replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "")
  .replace(/```yaml\r?\n[\s\S]*?```/g, "");
for (const role of Object.keys(result.tokens.typography)) {
  if (!proseOutsideYaml.includes(`\`${role}\``)) {
    fail(
      `typography role "${role}" has no prose in DESIGN.md outside YAML blocks (mention \`${role}\` in the Typography section)`,
    );
  }
}

/* -------------------------------------------------------------------------- */
/* 3. WCAG contrast matrix                                                    */
/* -------------------------------------------------------------------------- */

function channel(value) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  const r = ((value >> 16) & 255) / 255;
  const g = ((value >> 8) & 255) / 255;
  const b = (value & 255) / 255;
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(foreground, background) {
  const a = luminance(foreground);
  const b = luminance(background);
  const [high, low] = a > b ? [a, b] : [b, a];
  return (high + 0.05) / (low + 0.05);
}

const SURFACES = [
  "surface.page",
  "surface.default",
  "surface.raised",
  "surface.raised-high",
  "surface.raised-highest",
  "surface.muted",
];

const TEXT_ROLES = ["content.primary", "content.secondary", "content.navigation", "accent.text"];
const FOREGROUND_PAIRS = [
  ["accent.base", "accent.foreground"],
  ["accent.container", "accent.container-foreground"],
  ["accent.muted-container", "accent.muted-container-foreground"],
  ...["success", "warning", "info", "error"].flatMap((family) => [
    [`${family}.base`, `${family}.foreground`],
    [`${family}.container`, `${family}.container-foreground`],
  ]),
];

const UI_PAIRS = [
  ["surface.default", "border.control"],
  ["surface.page", "focus.ring"],
  ["surface.default", "focus.ring"],
];

function hexOf(mode, role) {
  const entry = result.json.colors[mode][role];
  if (!entry?.hex) {
    fail(`${mode}: role "${role}" has no resolvable color value`);
    return undefined;
  }
  return entry.hex;
}

function ratioOf(mode, foreground, background) {
  const fg = hexOf(mode, foreground);
  const bg = hexOf(mode, background);
  return fg === undefined || bg === undefined ? undefined : contrast(fg, bg);
}

for (const mode of ["light", "dark"]) {
  for (const role of TEXT_ROLES) {
    for (const surface of SURFACES) {
      const ratio = ratioOf(mode, role, surface);
      if (ratio !== undefined && ratio < 4.5) {
        fail(`${mode}: text ${role} on ${surface} is ${ratio.toFixed(2)}:1 (needs 4.5:1)`);
      }
    }
  }

  // content.tertiary is deliberately restricted to page/default; see DESIGN.md.
  for (const surface of ["surface.page", "surface.default"]) {
    const ratio = ratioOf(mode, "content.tertiary", surface);
    if (ratio !== undefined && ratio < 4.5) {
      fail(`${mode}: text content.tertiary on ${surface} is ${ratio.toFixed(2)}:1 (needs 4.5:1)`);
    }
  }

  for (const [background, foreground] of FOREGROUND_PAIRS) {
    const ratio = ratioOf(mode, foreground, background);
    if (ratio !== undefined && ratio < 4.5) {
      fail(`${mode}: ${foreground} on ${background} is ${ratio.toFixed(2)}:1 (needs 4.5:1)`);
    }
  }

  for (const [surface, ui] of UI_PAIRS) {
    const ratio = ratioOf(mode, ui, surface);
    if (ratio !== undefined && ratio < 3) {
      fail(`${mode}: UI ${ui} on ${surface} is ${ratio.toFixed(2)}:1 (needs 3:1)`);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Report                                                                     */
/* -------------------------------------------------------------------------- */

for (const advisory of advisories) console.warn(`advisory: ${advisory}`);

if (errors.length > 0) {
  console.error(`\nbdesign check failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `bdesign check passed: ${Object.keys(result.json.colors.light).length} roles x 2 modes, ` +
    `${Object.keys(result.tokens.typography).length} typography roles validated, ` +
    `${GENERATED_FILES.length} generated files fresh, contrast matrix green`,
);
console.log(`  source: ${DESIGN_PATH}`);
