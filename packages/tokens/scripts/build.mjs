#!/usr/bin/env node
/**
 * Compile DESIGN.md into the files the packages and the docs consume.
 *
 * The generation is pure (`lib/design.mjs`); this script only writes the result.
 * `build` fails if any color does not round-trip to its authored sRGB hex exactly,
 * or if light/dark role sets differ.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { GENERATED_FILES, SRC_DIR, generate } from "./lib/design.mjs";

mkdirSync(SRC_DIR, { recursive: true });

const result = generate();

for (const file of GENERATED_FILES) {
  writeFileSync(join(SRC_DIR, file), result.files[file], "utf8");
}

const roles = Object.keys(result.json.colors.light).length;
const primitives = Object.keys(result.json.colors.primitives).length;

console.log(`bdesign tokens: wrote ${GENERATED_FILES.length} files to packages/tokens/src`);
console.log(`  ${primitives} primitives, ${roles} semantic roles x 2 modes`);
console.log(`  every color round-trips exactly to its authored hex`);
