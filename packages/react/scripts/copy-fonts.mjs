#!/usr/bin/env node
/**
 * Copy the KaTeX font files referenced by the compiled stylesheet into
 * dist/fonts. The stylesheet keeps KaTeX's relative `fonts/...` URLs, so the
 * package export is self-contained without a consumer copy step.
 *
 * Reads node_modules/katex/dist/fonts; writes dist/fonts. Fails when the
 * KaTeX fonts directory is missing or dist/ has not been created by the
 * stylesheet build.
 */
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG_DIR = join(HERE, "..");
const SOURCE = join(PKG_DIR, "node_modules/katex/dist/fonts");
const DIST = join(PKG_DIR, "dist");
const TARGET = join(DIST, "fonts");

if (!existsSync(SOURCE)) {
  console.error(`copy-fonts: missing KaTeX fonts at ${SOURCE}`);
  process.exit(1);
}
if (!existsSync(DIST)) {
  console.error(`copy-fonts: missing ${DIST}; run the stylesheet build first`);
  process.exit(1);
}

rmSync(TARGET, { recursive: true, force: true });
cpSync(SOURCE, TARGET, { recursive: true });
console.log(`copy-fonts: copied KaTeX fonts to ${TARGET}`);
