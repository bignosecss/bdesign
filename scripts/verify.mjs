#!/usr/bin/env node
/**
 * Verification tier runner for the local edit → PR → release loop.
 *
 * Tiers:
 *   edit    (T0) changed-file fast loop: ESLint with cache (including the
 *               repo-local bdesign TS/TSX rules), Prettier check and the
 *               per-file CSS source rules; `--staged` limits the file set to
 *               staged additions/modifications/type-changes and refuses a
 *               staged path that also has unstaged edits
 *   fast    (T1) edit plus affected package checks, unit tests and typecheck
 *               from the path → package/rule mapping in this script
 *   pr      (T2) lint, format:check, build, check, test and docs:build
 *   release (T3) pr plus test:e2e and test:architecture; seo:gate is documented
 *               as a release-only gate that needs `--validator-ssh <host>`
 *
 * Changed-file discovery works in linked worktrees: it uses the current
 * worktree's git index/worktree, takes branch commits from `git merge-base
 * HEAD main` (falling back to `origin/main`, then HEAD), and includes staged,
 * unstaged and untracked files. Deleted files are skipped. The ESLint cache
 * lives under `node_modules/.cache/` and is keyed to eslint.config.mjs and the
 * local plugin sources so editing a rule never reuses a stale result.
 *
 * Exits 0 when the tier passes (including when there are no changed files),
 * exits with the failing command's status on failure, and exits 2 on usage
 * errors. Reads git and the working tree; writes only the ESLint cache.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { sourceRuleOffences } from "./check-context.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const PNPM = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

const LINT_EXTENSIONS = new Set([".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs"]);
const PRETTIER_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".json5",
  ".jsonc",
  ".css",
  ".scss",
  ".less",
  ".md",
  ".mdx",
  ".html",
  ".yaml",
  ".yml",
  ".graphql",
  ".gql",
  ".vue",
]);
const ESLINT_IGNORED_DIRS = new Set([
  "node_modules",
  "dist",
  ".next",
  "out",
  "coverage",
  "playwright-report",
  "test-results",
  ".agents",
  ".turbo",
]);

const HELP = `Usage: pnpm verify:<tier> [options]

Tiers:
  pnpm verify:edit [--staged]   T0 changed-file loop (lint --cache, Prettier, CSS rules)
  pnpm verify:fast              T1 T0 plus affected package checks, unit tests and typecheck
  pnpm verify:pr                T2 lint, format:check, build, check, test, docs:build
  pnpm verify:release           T3 verify:pr plus test:e2e and test:architecture

See docs/verification.md for the canonical matrix, targets and definition of done.`;

/* Process helpers --------------------------------------------------------- */
function runStep(step) {
  console.log(`\n▸ ${step.label}`);
  const [command, ...args] = step.argv;
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32" && command === PNPM,
  });
  if (result.error) {
    console.error(`verify: could not run ${step.label}: ${result.error.message}`);
    return 1;
  }
  return result.status ?? 1;
}

function gitCapture(args, { required = true } = {}) {
  const result = spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  if (result.error) {
    throw new Error(`could not run git: ${result.error.message}`);
  }
  if (required && result.status !== 0) {
    const detail = (result.stderr || result.stdout || "").trim();
    throw new Error(`git ${args.join(" ")} failed${detail ? `: ${detail}` : ""}`);
  }
  return result;
}

function ensureGitWorktree() {
  const result = gitCapture(["rev-parse", "--is-inside-work-tree"], { required: false });
  if (result.status !== 0 || result.stdout.trim() !== "true") {
    throw new Error(
      "verify requires a git worktree; run it from the repository checkout or a linked worktree",
    );
  }
}

function splitNul(output) {
  return output.split("\0").filter(Boolean);
}

function findMergeBase() {
  for (const ref of ["refs/heads/main", "refs/remotes/origin/main"]) {
    const exists = gitCapture(["rev-parse", "--verify", "--quiet", `${ref}^{commit}`], {
      required: false,
    });
    if (exists.status !== 0) continue;
    const base = gitCapture(["merge-base", "HEAD", ref], { required: false });
    if (base.status === 0 && base.stdout.trim()) return base.stdout.trim();
  }
  return null;
}

/**
 * List changed/additions/modifications (repo-relative POSIX paths) that still
 * exist in the worktree. `staged` returns only index changes.
 */
export function listChangedFiles({ staged = false } = {}) {
  ensureGitWorktree();
  let files;
  if (staged) {
    const stagedDiff = gitCapture(["diff", "--cached", "--name-only", "--diff-filter=ACMRT", "-z"]);
    files = splitNul(stagedDiff.stdout);
  } else {
    const base = findMergeBase();
    let trackedDiff = gitCapture(
      ["diff", "--name-only", "--diff-filter=ACMRT", "-z", base ?? "HEAD"],
      { required: false },
    );
    if (trackedDiff.status !== 0) {
      trackedDiff = gitCapture(["diff", "--name-only", "--diff-filter=ACMRT", "-z", "HEAD"], {
        required: false,
      });
    }
    const tracked = trackedDiff.status === 0 ? splitNul(trackedDiff.stdout) : [];
    const untracked = splitNul(
      gitCapture(["ls-files", "--others", "--exclude-standard", "-z"]).stdout,
    );
    files = [...tracked, ...untracked];
  }
  const normalized = [...new Set(files.map((file) => file.replace(/\\/g, "/")))].sort();
  return normalized.filter((rel) => existsSync(join(ROOT, rel)));
}

/* Prettier + ESLint filters ----------------------------------------------- */
function globToRegExp(pattern) {
  let out = "^";
  for (let index = 0; index < pattern.length; index += 1) {
    const ch = pattern[index];
    if (ch === "*") {
      if (pattern[index + 1] === "*") {
        out += ".*";
        index += 1;
      } else {
        out += "[^/]*";
      }
    } else if (ch === "?") {
      out += "[^/]";
    } else {
      out += ch.replace(/[.+^${}()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp(`${out}$`);
}

function isPrettierIgnored(rel) {
  const ignorePath = join(ROOT, ".prettierignore");
  if (!existsSync(ignorePath)) return false;
  const patterns = readFileSync(ignorePath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  for (const raw of patterns) {
    const pattern = raw.replace(/^\/+/, "").replace(/\/+$/, "");
    if (!pattern) continue;
    if (pattern.includes("*")) {
      if (pattern.includes("/")) {
        if (globToRegExp(pattern).test(rel)) return true;
      } else if (rel.split("/").some((segment) => globToRegExp(pattern).test(segment))) {
        return true;
      }
    } else if (pattern.includes("/")) {
      if (rel === pattern || rel.startsWith(`${pattern}/`)) return true;
    } else if (rel.split("/").includes(pattern)) {
      return true;
    }
  }
  return false;
}

function isEslintIgnored(rel) {
  if (rel.split("/").some((segment) => ESLINT_IGNORED_DIRS.has(segment))) return true;
  if (rel.startsWith(".claude/skills/")) return true;
  if (rel.startsWith("packages/tokens/src/")) return true;
  return false;
}

function chunk(items, size) {
  const batches = [];
  for (let index = 0; index < items.length; index += size) {
    batches.push(items.slice(index, index + size));
  }
  return batches;
}

function formatFileList(files) {
  if (files.length <= 3) return files.join(" ");
  return `${files.slice(0, 3).join(" ")} (+${files.length - 3} more)`;
}

function walkPluginFiles(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walkPluginFiles(full, out);
    else if (/\.(?:mjs|cjs|js)$/.test(name)) out.push(full);
  }
  return out;
}

function eslintCacheLocation() {
  const hash = createHash("sha256");
  const configPath = join(ROOT, "eslint.config.mjs");
  hash.update(existsSync(configPath) ? readFileSync(configPath) : "");
  for (const depFile of ["package.json", "pnpm-lock.yaml"]) {
    const depPath = join(ROOT, depFile);
    hash.update(existsSync(depPath) ? readFileSync(depPath) : "");
  }
  const pluginDir = join(ROOT, "tools/eslint-plugin-bdesign");
  for (const file of walkPluginFiles(pluginDir)) {
    hash.update(relative(ROOT, file).split(sep).join("/"));
    hash.update(readFileSync(file));
  }
  const cacheDir = join(ROOT, "node_modules", ".cache");
  mkdirSync(cacheDir, { recursive: true });
  return relative(ROOT, join(cacheDir, `bdesign-eslint-${hash.digest("hex").slice(0, 12)}.cache`))
    .split(sep)
    .join("/");
}

/* T0 — verify:edit ------------------------------------------------------- */
export function runEdit({ files, staged = false } = {}) {
  const changed = files ?? listChangedFiles({ staged });
  const label = staged ? "staged" : "changed";
  if (changed.length === 0) {
    console.log(`verify:edit — no ${label} files; nothing to check.`);
    return 0;
  }
  if (staged) {
    const unstaged = changed.filter((rel) => {
      const diff = gitCapture(["--literal-pathspecs", "diff", "--name-only", "-z", "--", rel], {
        required: false,
      });
      return diff.status === 0 && splitNul(diff.stdout).length > 0;
    });
    if (unstaged.length > 0) {
      console.error(
        `verify:edit --staged refused: staged path(s) also have unstaged changes: ${unstaged.join(", ")}. ` +
          "Stage the final content (git add) or reset unstaged edits, then commit; CI still checks every committed file.",
      );
      return 1;
    }
  }

  const lintFiles = changed.filter(
    (rel) => LINT_EXTENSIONS.has(extname(rel).toLowerCase()) && !isEslintIgnored(rel),
  );
  const prettierFiles = changed.filter((rel) => {
    const extension = extname(rel).toLowerCase();
    return (
      PRETTIER_EXTENSIONS.has(extension) && !isPrettierIgnored(rel) && existsSync(join(ROOT, rel))
    );
  });

  console.log(
    `verify:edit — checking ${changed.length} ${label} file(s) ` +
      `(${lintFiles.length} lint, ${prettierFiles.length} format, CSS rules).`,
  );

  if (lintFiles.length > 0) {
    const cacheLocation = eslintCacheLocation();
    for (const batch of chunk(lintFiles, 80)) {
      const status = runStep({
        label: `pnpm exec eslint --cache ${formatFileList(batch)}`,
        argv: [
          PNPM,
          "exec",
          "eslint",
          "--cache",
          "--cache-location",
          cacheLocation,
          "--",
          ...batch,
        ],
      });
      if (status !== 0) {
        console.error(
          "verify:edit failed: ESLint reported errors in changed files. Fix them and re-run `pnpm verify:edit` (or `pnpm verify:edit --staged` for staged files).",
        );
        return status;
      }
    }
  }

  if (prettierFiles.length > 0) {
    for (const batch of chunk(prettierFiles, 100)) {
      const status = runStep({
        label: `pnpm exec prettier --check ${formatFileList(batch)}`,
        argv: [PNPM, "exec", "prettier", "--check", "--", ...batch],
      });
      if (status !== 0) {
        console.error(
          "verify:edit failed: Prettier reported formatting differences. Run `pnpm exec prettier --write <changed files>` and re-run `pnpm verify:edit`.",
        );
        return status;
      }
    }
  }

  const ruleErrors = [];
  for (const rel of changed) {
    const absolute = join(ROOT, rel);
    if (!existsSync(absolute)) continue;
    if (extname(rel).toLowerCase() === ".css") {
      const source = readFileSync(absolute, "utf8");
      ruleErrors.push(...sourceRuleOffences(rel, source));
    }
  }
  if (ruleErrors.length > 0) {
    console.error(`verify:edit failed: CSS rules found ${ruleErrors.length} issue(s):`);
    for (const error of ruleErrors) console.error(`  - ${error}`);
    return 1;
  }

  console.log(`verify:edit passed: ${changed.length} ${label} file(s) clean.`);
  return 0;
}

/* T1 — verify:fast ------------------------------------------------------- */
const FAST_RULES = [
  {
    id: "tokens",
    label: "tokens / DESIGN.md",
    match: (rel) => rel === "DESIGN.md" || rel.startsWith("packages/tokens/"),
    commands: (paths) => [
      ...(paths.includes("DESIGN.md")
        ? [{ label: "pnpm lint:design", argv: [PNPM, "run", "lint:design"] }]
        : []),
      {
        label: "pnpm --filter @pterosaurscannotfly/bdesign run check",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/bdesign", "run", "check"],
      },
      {
        label: "pnpm --filter @pterosaurscannotfly/bdesign run test",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/bdesign", "run", "test"],
      },
      {
        label: "pnpm --filter @pterosaurscannotfly/bdesign-react run check",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/bdesign-react", "run", "check"],
      },
    ],
  },
  {
    id: "react",
    label: "react components",
    match: (rel) => rel.startsWith("packages/react/"),
    commands: () => [
      {
        label: "pnpm --filter @pterosaurscannotfly/bdesign-react run check",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/bdesign-react", "run", "check"],
      },
      {
        label: "pnpm --filter @pterosaurscannotfly/bdesign-react run test",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/bdesign-react", "run", "test"],
      },
      {
        label: "pnpm --filter @pterosaurscannotfly/docs run check:translations",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/docs", "run", "check:translations"],
      },
      {
        label: "pnpm check:context",
        argv: [PNPM, "run", "check:context"],
      },
    ],
  },
  {
    id: "templates",
    label: "template apps",
    match: (rel) => rel.startsWith("templates/"),
    commands: () => [
      {
        label: "pnpm --filter @pterosaurscannotfly/bdesign-react run build",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/bdesign-react", "run", "build"],
      },
      {
        label: "pnpm --filter @pterosaurscannotfly/template-ai-chat run check",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/template-ai-chat", "run", "check"],
      },
      {
        label: "pnpm --filter @pterosaurscannotfly/template-ai-chat run test",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/template-ai-chat", "run", "test"],
      },
      {
        label: "pnpm check:context",
        argv: [PNPM, "run", "check:context"],
      },
    ],
  },
  {
    id: "docs",
    label: "docs / content",
    match: (rel) => rel.startsWith("apps/docs/"),
    commands: () => [
      {
        label: "pnpm --filter @pterosaurscannotfly/docs run check",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/docs", "run", "check"],
      },
      {
        label: "pnpm --filter @pterosaurscannotfly/docs run check:translations",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/docs", "run", "check:translations"],
      },
      {
        label: "pnpm --filter @pterosaurscannotfly/docs run test:registry",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/docs", "run", "test:registry"],
      },
      {
        label: "pnpm --filter @pterosaurscannotfly/docs run test:search",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/docs", "run", "test:search"],
      },
      {
        label: "pnpm --filter @pterosaurscannotfly/docs run test:seo",
        argv: [PNPM, "--filter", "@pterosaurscannotfly/docs", "run", "test:seo"],
      },
      {
        label: "pnpm check:context",
        argv: [PNPM, "run", "check:context"],
      },
    ],
  },
  {
    id: "gates",
    label: "scripts / gates",
    match: (rel) =>
      /^(?:scripts|tools|evals)\//.test(rel) ||
      rel.startsWith("docs/architecture/") ||
      rel.startsWith(".github/") ||
      rel.startsWith(".githooks/") ||
      rel === "eslint.config.mjs" ||
      rel === "package.json" ||
      rel === "pnpm-workspace.yaml" ||
      rel === "tsconfig.base.json" ||
      rel === ".prettierignore" ||
      rel === ".gitignore",
    commands: (paths) => [
      {
        label:
          "node --test scripts/check-context.test.mjs scripts/check-copy-contract.test.mjs scripts/verify.test.mjs tools/eslint-plugin-bdesign/rules.test.mjs",
        argv: [
          process.execPath,
          "--test",
          "scripts/check-context.test.mjs",
          "scripts/check-copy-contract.test.mjs",
          "scripts/verify.test.mjs",
          "tools/eslint-plugin-bdesign/rules.test.mjs",
        ],
      },
      {
        label: "node evals/api-shape/run.mjs --self-test",
        argv: [process.execPath, "evals/api-shape/run.mjs", "--self-test"],
      },
      ...(paths.some((rel) => rel.startsWith("tools/") || rel === "eslint.config.mjs")
        ? [{ label: "pnpm lint", argv: [PNPM, "run", "lint"] }]
        : []),
      { label: "pnpm check", argv: [PNPM, "run", "check"] },
    ],
  },
  {
    id: "static",
    label: "static check (unmapped path)",
    match: () => true,
    commands: () => [{ label: "pnpm check", argv: [PNPM, "run", "check"] }],
  },
];

/** Map changed files to affected check groups in a stable order. */
export function planFast(files) {
  const groups = new Map();
  for (const rel of files) {
    const rule = FAST_RULES.find((candidate) => candidate.match(rel));
    if (!groups.has(rule.id)) groups.set(rule.id, { rule, files: [] });
    groups.get(rule.id).files.push(rel);
  }
  return FAST_RULES.filter((rule) => groups.has(rule.id)).map((rule) => {
    const matched = groups.get(rule.id).files;
    return { id: rule.id, label: rule.label, files: matched, commands: rule.commands(matched) };
  });
}

export function runFast({ files } = {}) {
  const changed = files ?? listChangedFiles();
  if (changed.length === 0) {
    console.log("verify:fast — no changed files; nothing to check.");
    return 0;
  }
  const editStatus = runEdit({ files: changed });
  if (editStatus !== 0) return editStatus;
  const plan = planFast(changed);
  const steps = [];
  const seen = new Set();
  for (const group of plan) {
    for (const step of group.commands) {
      const key = step.argv.join("\u0000");
      if (seen.has(key)) continue;
      seen.add(key);
      steps.push(step);
    }
  }
  console.log(
    `\nverify:fast — affected: ${plan.map((group) => `${group.id} (${group.files.length})`).join(", ")}; ${steps.length} command(s)`,
  );
  for (const step of steps) {
    const status = runStep(step);
    if (status !== 0) {
      console.error(`verify:fast failed at \`${step.label}\` (exit ${status}).`);
      return status;
    }
  }
  console.log("\nverify:fast passed.");
  return 0;
}

/* T2 / T3 — verify:pr and verify:release -------------------------------- */
const PR_STEPS = [
  { label: "pnpm lint", argv: [PNPM, "run", "lint"] },
  { label: "pnpm format:check", argv: [PNPM, "run", "format:check"] },
  { label: "pnpm build", argv: [PNPM, "run", "build"] },
  { label: "pnpm check", argv: [PNPM, "run", "check"] },
  { label: "pnpm test", argv: [PNPM, "run", "test"] },
  { label: "pnpm docs:build", argv: [PNPM, "run", "docs:build"] },
];
const RELEASE_EXTRA_STEPS = [
  { label: "pnpm test:e2e", argv: [PNPM, "run", "test:e2e"] },
  { label: "pnpm test:architecture", argv: [PNPM, "run", "test:architecture"] },
];

function runPrSteps(tier) {
  console.log(
    `verify:${tier} — T2 full static/build gate: ${PR_STEPS.map((step) => step.label).join(", ")}`,
  );
  for (const step of PR_STEPS) {
    const status = runStep(step);
    if (status !== 0) {
      console.error(`verify:${tier} failed at \`${step.label}\` (exit ${status}).`);
      return status;
    }
  }
  return 0;
}

export function runPr() {
  const status = runPrSteps("pr");
  if (status === 0) console.log("\nverify:pr passed.");
  return status;
}

export function runRelease() {
  const status = runPrSteps("release");
  if (status !== 0) return status;
  for (const step of RELEASE_EXTRA_STEPS) {
    const stepStatus = runStep(step);
    if (stepStatus !== 0) {
      console.error(`verify:release failed at \`${step.label}\` (exit ${stepStatus}).`);
      return stepStatus;
    }
  }
  console.log(
    "\nverify:release passed. Release-only: run `pnpm seo:gate --validator-ssh <host>` (or set SEO_VALIDATOR_SSH) with a reachable validator host before deploying.",
  );
  return 0;
}

/* CLI -------------------------------------------------------------------- */
function usageError(message) {
  console.error(`verify: ${message}\n\n${HELP}`);
  return 2;
}

function main(argv) {
  const [tier, ...rest] = argv;
  if (!tier || tier === "--help" || tier === "-h") {
    console.log(HELP);
    return 0;
  }
  if (tier === "edit") {
    let staged = false;
    for (const arg of rest) {
      if (arg === "--staged") staged = true;
      else if (arg === "--help" || arg === "-h") {
        console.log(HELP);
        return 0;
      } else return usageError(`unknown option "${arg}" for verify:edit (supported: --staged)`);
    }
    return runEdit({ staged });
  }
  if (tier === "fast" || tier === "pr" || tier === "release") {
    for (const arg of rest) {
      if (arg === "--help" || arg === "-h") {
        console.log(HELP);
        return 0;
      }
      return usageError(`verify:${tier} accepts no options (got "${arg}")`);
    }
    if (tier === "fast") return runFast();
    return tier === "pr" ? runPr() : runRelease();
  }
  return usageError(`unknown tier "${tier}" (expected edit, fast, pr or release)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(`verify: ${error.message}`);
    process.exitCode = 1;
  }
}
