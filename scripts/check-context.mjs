#!/usr/bin/env node
/**
 * Agent-context gate. Fails when:
 *   - AGENTS.md grows past its byte budget or CLAUDE.md stops importing it
 *   - AGENTS.md or README.md stops linking the docs map
 *   - docs/README.md misses a repository doc (orphan) or a relative markdown link breaks
 *   - a repository script is named by no other scanned file (dead script; substring match over
 *     the working tree, including untracked files)
 *   - a transition names `transform` (also `_transform`), which Tailwind v4 does not emit for
 *     scale/translate/rotate
 *   - app or component source uses a `*-primitive-*` utility instead of a semantic token
 *   - a component file using data-[starting-style] lacks the reduced-motion neutralisers
 *     (file-level presence check, not per element)
 *   - docs/architecture/index.html is stale against its generator
 *
 * Reads only the repo; no git required.
 */
import { Buffer } from "node:buffer";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const AGENTS_BUDGET = 5000; // bytes; always-loaded context is paid on every turn

const SKIP_DIRS = new Set([
  ".git",
  ".next",
  ".turbo",
  ".agents",
  ".claude",
  "node_modules",
  "out",
  "dist",
  "coverage",
  "playwright-report",
  "test-results",
  "exports",
]);

const errors = [];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const toRel = (file) => relative(ROOT, file).split(sep).join("/");
const read = (rel) => readFileSync(join(ROOT, rel), "utf8");

const files = walk(ROOT);
const mdFiles = files.filter((file) => file.endsWith(".md"));

/* Entry layer -------------------------------------------------------------- */
const agents = read("AGENTS.md");
const agentsBytes = Buffer.byteLength(agents);
if (!/@AGENTS\.md/.test(read("CLAUDE.md"))) {
  errors.push("CLAUDE.md must import @AGENTS.md");
}
if (agentsBytes > AGENTS_BUDGET) {
  errors.push(
    `AGENTS.md is ${agentsBytes} bytes (budget ${AGENTS_BUDGET}) — move detail to docs/README.md or a gate`,
  );
}

/* Markdown links + orphan docs -------------------------------------------- */
function linkTargets(content) {
  const body = content.replace(/^```[\s\S]*?^```/gm, "");
  const targets = [];
  const re = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match;
  while ((match = re.exec(body))) targets.push(match[1]);
  // Raw HTML media in markdown (<img src>, <source srcset>) is checked as well.
  for (const media of body.matchAll(/\b(?:src|srcset)="([^"]+)"/g)) {
    for (const candidate of media[1].split(",")) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url) targets.push(url);
    }
  }
  return targets;
}

function resolveLink(fromRel, target) {
  let value = target.trim().replace(/^<|>$/g, "");
  if (!value || value.startsWith("#") || value.startsWith("/")) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null;
  value = value.split("#")[0].split("?")[0];
  if (!value) return null;
  return toRel(resolve(dirname(join(ROOT, fromRel)), value));
}

const map = "docs/README.md";
const linkedFromMap = new Set();

for (const file of mdFiles) {
  const rel = toRel(file);
  for (const target of linkTargets(readFileSync(file, "utf8"))) {
    const resolved = resolveLink(rel, target);
    if (!resolved) continue;
    if (!existsSync(join(ROOT, resolved))) {
      errors.push(`${rel}: broken relative link "${target}"`);
    } else if (rel === map) {
      linkedFromMap.add(resolved);
    }
  }
}

if (!existsSync(join(ROOT, map))) {
  errors.push(`${map} is missing — it is the single documentation map`);
} else {
  for (const entry of ["AGENTS.md", "README.md"]) {
    const linksMap = linkTargets(read(entry))
      .map((target) => resolveLink(entry, target))
      .includes(map);
    if (!linksMap) errors.push(`${entry} must link the documentation map at ${map}`);
  }
  for (const file of mdFiles) {
    const rel = toRel(file);
    if (rel === map) continue;
    if (rel.startsWith(".changeset/")) continue; // Changesets tooling owns these
    if (basename(rel) === "AGENTS.md" || basename(rel) === "CLAUDE.md") continue; // harness-discovered
    if (!linkedFromMap.has(rel)) {
      errors.push(`orphan doc: ${rel} is not linked from ${map} — add it to the map or delete it`);
    }
  }
}

/* Dead scripts ------------------------------------------------------------- */
const TEXT_EXT = new Set([".mjs", ".js", ".ts", ".tsx", ".json", ".yml", ".yaml", ".md", ".css"]);
const textFiles = files.filter(
  (file) => TEXT_EXT.has(extname(file)) && !toRel(file).endsWith("pnpm-lock.yaml"),
);
const textByRel = new Map(textFiles.map((file) => [toRel(file), readFileSync(file, "utf8")]));
const scripts = files
  .map(toRel)
  .filter(
    (rel) =>
      /^(?:scripts|apps\/docs\/scripts|packages\/(?:tokens|react)\/scripts)\/.*\.mjs$/.test(rel) ||
      /^docs\/architecture\/[^/]+\.mjs$/.test(rel),
  );

for (const rel of scripts) {
  const name = basename(rel);
  let referenced = false;
  for (const [other, content] of textByRel) {
    if (other !== rel && content.includes(name)) {
      referenced = true;
      break;
    }
  }
  if (!referenced) {
    errors.push(`dead script: ${rel} is named by no other scanned file — wire it in or delete it`);
  }
}

/* Tailwind v4 motion rules ------------------------------------------------- */
const SOURCE_ROOTS = [
  "packages/react/src/",
  "apps/docs/app/",
  "apps/docs/components/",
  "apps/docs/lib/",
];
const GENERATED = new Set([
  "apps/docs/lib/registry.ts",
  "apps/docs/lib/demo-map.ts",
  "apps/docs/lib/pattern-registry.ts",
]);
const TRANSITION_ARBITRARY = /transition-\[([^\]]*)\]/g;
const PRIMITIVE_UTILITY = /\b(?:bg|text|border|ring|outline|fill|stroke)-primitive-/;
const stripComments = (code) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

for (const file of files) {
  const rel = toRel(file);
  if (GENERATED.has(rel) || !SOURCE_ROOTS.some((root) => rel.startsWith(root))) continue;
  if (!/\.(?:tsx?|css)$/.test(rel)) continue;
  const code = stripComments(readFileSync(file, "utf8"));
  const bad = [...code.matchAll(TRANSITION_ARBITRARY)].find((m) =>
    m[1].split(/[\s,_]+/).includes("transform"),
  );
  if (bad) {
    errors.push(
      `${rel}: "${bad[0]}" transitions transform, which Tailwind v4 never emits for scale/translate/rotate`,
    );
  }
  const primitive = code.match(PRIMITIVE_UTILITY);
  if (primitive) {
    errors.push(`${rel}: primitive utility "${primitive[0]}" — use a semantic or component token`);
  }
}

for (const file of files) {
  const rel = toRel(file);
  if (!rel.startsWith("packages/react/src/components/") || !rel.endsWith(".tsx")) continue;
  if (rel.endsWith(".demo.tsx") || rel.endsWith(".test.tsx")) continue;
  const code = readFileSync(file, "utf8");
  if (!code.includes("data-[starting-style]:")) continue;
  const missing = [];
  if (!code.includes("motion-reduce:transition-none"))
    missing.push("motion-reduce:transition-none");
  if (!code.includes("motion-reduce:data-[starting-style]:")) {
    missing.push("motion-reduce:data-[starting-style]:");
  }
  if (missing.length > 0) {
    errors.push(`${rel}: uses data-[starting-style] without ${missing.join(" and ")}`);
  }
}

/* Generated architecture page --------------------------------------------- */
const pageCheck = spawnSync(
  process.execPath,
  [join(ROOT, "docs/architecture/build-page.mjs"), "--check"],
  {
    encoding: "utf8",
  },
);
if (pageCheck.status !== 0) {
  errors.push(
    `docs/architecture/index.html is stale — run \`node docs/architecture/build-page.mjs\` (${(
      pageCheck.stderr || ""
    ).trim()})`,
  );
}

/* Report ------------------------------------------------------------------- */
if (errors.length > 0) {
  console.error(`context check failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `context check passed: AGENTS.md ${agentsBytes}/${AGENTS_BUDGET} bytes, ${mdFiles.length} markdown files linked, ` +
    `${scripts.length} scripts referenced, motion rules and architecture page fresh`,
);
