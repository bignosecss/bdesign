#!/usr/bin/env node
/**
 * Embed each standalone template app into the static docs export.
 *
 * Reads templates/<slug>/package.json and builds every template through its
 * package build script, then copies templates/<slug>/dist into
 * apps/docs/out/templates/<slug>/app. Runs after scripts/postbuild.mjs so the
 * docs gates (Pagefind, Markdown endpoints, translation parity) inspect the
 * rendered routes and the template bundle ships in the same out/ deployment.
 *
 * Fails when out/index.html is missing, templates/ has no package project,
 * a template build exits non-zero, or its dist lacks index.html.
 */
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP_DIR = join(HERE, "..");
const REPO_DIR = join(APP_DIR, "../..");
const TEMPLATES_DIR = join(REPO_DIR, "templates");
const OUT_DIR = join(APP_DIR, "out");

function fail(message) {
  console.error(`embed-templates: ${message}`);
  process.exit(1);
}

if (!existsSync(join(OUT_DIR, "index.html"))) {
  fail(`${OUT_DIR} has no index.html; run the docs build first`);
}
if (!existsSync(TEMPLATES_DIR)) {
  fail(`${TEMPLATES_DIR} is missing`);
}

const slugs = readdirSync(TEMPLATES_DIR).filter((name) => {
  const dir = join(TEMPLATES_DIR, name);
  return statSync(dir).isDirectory() && existsSync(join(dir, "package.json"));
});
if (slugs.length === 0) {
  fail("no templates/*/package.json found");
}

for (const slug of slugs) {
  const templateDir = join(TEMPLATES_DIR, slug);
  const pkg = JSON.parse(readFileSync(join(templateDir, "package.json"), "utf8"));
  if (typeof pkg.name !== "string" || typeof pkg.scripts?.build !== "string") {
    fail(`templates/${slug}/package.json needs a name and a build script`);
  }
  const build = spawnSync("pnpm", ["--filter", pkg.name, "run", "build"], {
    cwd: REPO_DIR,
    stdio: "inherit",
  });
  if (build.status !== 0) {
    fail(`build failed for ${pkg.name}`);
  }
  const dist = join(templateDir, "dist");
  if (!existsSync(join(dist, "index.html"))) {
    fail(`templates/${slug}/dist/index.html is missing`);
  }
  const target = join(OUT_DIR, "templates", slug, "app");
  rmSync(target, { recursive: true, force: true });
  mkdirSync(dirname(target), { recursive: true });
  cpSync(dist, target, { recursive: true });
  console.log(`embed-templates: ${slug} -> out/templates/${slug}/app`);
}
