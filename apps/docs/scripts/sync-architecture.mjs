#!/usr/bin/env node
/**
 * Copy the committed architecture loop exports into public/ so the docs app serves
 * them from /media/architecture in development and in the static export.
 *
 * Reads docs/architecture/exports/; writes apps/docs/public/media/architecture/
 * (git-ignored). Fails when any expected export is missing, so a renamed export
 * stops the build instead of leaving a broken landing illustration.
 */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, "../../../docs/architecture/exports");
const TARGET = join(HERE, "../public/media/architecture");
const FILES = [
  "bdesign-architecture-loop-light.gif",
  "bdesign-architecture-loop-dark.gif",
  "bdesign-architecture-light.png",
  "bdesign-architecture-dark.png",
];

const missing = FILES.filter((name) => !existsSync(join(SOURCE, name)));
if (missing.length > 0) {
  console.error(`architecture media missing in docs/architecture/exports: ${missing.join(", ")}`);
  process.exit(1);
}

mkdirSync(TARGET, { recursive: true });
for (const name of FILES) copyFileSync(join(SOURCE, name), join(TARGET, name));
console.log(`architecture media: copied ${FILES.length} files to public/media/architecture`);
