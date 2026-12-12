#!/usr/bin/env node
/**
 * Install the official Modern Web Guidance skill once and expose it to every
 * coding harness used by this repository.
 *
 *   canonical copy  .agents/skills/modern-web-guidance   (Codex, pi, opencode)
 *   Claude Code     .claude/skills/modern-web-guidance   (symlink to canonical)
 *
 * Usage:
 *   node scripts/setup-agent-guidance.mjs
 *   node scripts/setup-agent-guidance.mjs --check
 *   node scripts/setup-agent-guidance.mjs --force
 *   node scripts/setup-agent-guidance.mjs --from /path/to/modern-web-guidance
 *
 * The skill is an installed artifact, not source: both directories are ignored
 * by git. This script is the reproducible entry point.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import {
  cp,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  readlink,
  realpath,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_NAME = "modern-web-guidance";
const PACKAGE_NAME = "modern-web-guidance";
const CANONICAL = join(ROOT, ".agents", "skills", SKILL_NAME);
const CLAUDE_LINK = join(ROOT, ".claude", "skills", SKILL_NAME);
const LINK_TARGET = "../../.agents/skills/modern-web-guidance";
const REGISTRY = process.env.MWG_REGISTRY ?? "https://registry.npmjs.org";
const AGENTS_FILE = join(ROOT, "AGENTS.md");
const CLAUDE_FILE = join(ROOT, "CLAUDE.md");

const argv = process.argv.slice(2);
const force = argv.includes("--force") || argv.includes("update");
const checkOnly = argv.includes("--check");
let localSource = process.env.MWG_SKILL_SOURCE ?? null;
for (let index = 0; index < argv.length; index += 1) {
  if (argv[index] === "--from") localSource = argv[index + 1] ?? null;
  if (argv[index].startsWith("--from=")) localSource = argv[index].slice("--from=".length);
}
if (localSource) localSource = resolve(localSource);
if (argv.includes("--help") || argv.includes("-h")) {
  console.log(await readFile(fileURLToPath(import.meta.url), "utf8"));
  process.exit(0);
}

async function readVersion(directory) {
  try {
    return (await readFile(join(directory, "skill-version.txt"), "utf8")).trim();
  } catch {
    return null;
  }
}

function hasSkill(directory) {
  return existsSync(join(directory, "SKILL.md"));
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) throw new Error(`GET ${url} returned ${response.status}`);
  return response.json();
}

async function downloadSkill() {
  const meta = await fetchJson(`${REGISTRY}/${PACKAGE_NAME}/latest`);
  const tarballUrl = meta.dist?.tarball;
  if (!tarballUrl) throw new Error("npm registry did not return a tarball URL");

  const temporary = await mkdtemp(join(tmpdir(), "bdesign-mwg-"));
  const tarball = join(temporary, "package.tgz");
  const response = await fetch(tarballUrl, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok) throw new Error(`GET ${tarballUrl} returned ${response.status}`);
  await writeFile(tarball, new Uint8Array(await response.arrayBuffer()));

  execFileSync("tar", ["-xzf", tarball, "-C", temporary, `package/skills/${SKILL_NAME}`], {
    stdio: "pipe",
  });
  const extracted = join(temporary, "package", "skills", SKILL_NAME);
  if (!hasSkill(extracted)) throw new Error("the tarball does not contain the skill");
  return {
    directory: extracted,
    version: meta.version,
    cleanup: () => rm(temporary, { recursive: true, force: true }),
  };
}

async function claudeLinkMatches() {
  try {
    const stats = await lstat(CLAUDE_LINK);
    if (stats.isSymbolicLink()) {
      const current = await readlink(CLAUDE_LINK);
      if (current !== LINK_TARGET) return false;
      return (await realpath(CLAUDE_LINK)) === (await realpath(CANONICAL));
    }
    // Windows fallback: a copied skill still resolves for Claude Code.
    return stats.isDirectory() && hasSkill(CLAUDE_LINK);
  } catch {
    return false;
  }
}

async function linkClaude() {
  await mkdir(dirname(CLAUDE_LINK), { recursive: true });
  let stats = null;
  try {
    stats = await lstat(CLAUDE_LINK);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  if (stats) {
    if (stats.isSymbolicLink()) {
      if ((await readlink(CLAUDE_LINK)) === LINK_TARGET) {
        console.log(`Claude Code link is already correct: ${CLAUDE_LINK}`);
        return;
      }
      await rm(CLAUDE_LINK);
    } else if (stats.isDirectory() && !force) {
      throw new Error(
        `${CLAUDE_LINK} is a real directory. Re-run with --force to replace it with a symlink.`,
      );
    } else {
      await rm(CLAUDE_LINK, { recursive: true, force: true });
    }
  }

  try {
    await symlink(LINK_TARGET, CLAUDE_LINK, "dir");
    console.log(`Linked Claude Code skill: ${CLAUDE_LINK} -> ${LINK_TARGET}`);
  } catch (error) {
    if (error.code !== "EPERM" && error.code !== "EACCES") throw error;
    await cp(CANONICAL, CLAUDE_LINK, { recursive: true });
    console.warn("Symlinks are not permitted here; copied the skill for Claude Code instead.");
  }
}

async function check() {
  const agentsFile = existsSync(AGENTS_FILE);
  const claudeFile = existsSync(CLAUDE_FILE) ? await readFile(CLAUDE_FILE, "utf8") : "";
  const skillInstalled = hasSkill(CANONICAL);
  const claudeLinked = skillInstalled && (await claudeLinkMatches());
  const version = await readVersion(CANONICAL);

  const rows = [
    {
      harness: "Claude Code",
      instructions: "CLAUDE.md imports @AGENTS.md",
      skillPath: ".claude/skills/modern-web-guidance/SKILL.md",
      ok: agentsFile && claudeFile.includes("@AGENTS.md") && claudeLinked,
    },
    {
      harness: "Codex",
      instructions: "AGENTS.md",
      skillPath: ".agents/skills/modern-web-guidance/SKILL.md",
      ok: agentsFile && skillInstalled,
    },
    {
      harness: "pi",
      instructions: "AGENTS.md",
      skillPath: ".agents/skills/modern-web-guidance/SKILL.md",
      ok: agentsFile && skillInstalled,
    },
    {
      harness: "opencode",
      instructions: "AGENTS.md",
      skillPath: ".agents/skills/modern-web-guidance/SKILL.md",
      ok: agentsFile && skillInstalled,
    },
  ];

  const applicable = rows.map((row) => ({
    harness: row.harness,
    instructions: row.instructions,
    skill: row.skillPath,
    status: row.ok ? "ok" : "missing",
  }));
  console.table(applicable);
  console.log(
    skillInstalled
      ? `Installed skill version: ${version ?? "unknown"}`
      : `No skill installed at ${CANONICAL}`,
  );
  if (rows.some((row) => !row.ok)) {
    console.error("Agent guidance setup is incomplete. Run without --check to install.");
    process.exitCode = 1;
    return;
  }
  console.log("All harness paths resolve.");
}

if (checkOnly) {
  await check();
} else {
  let downloaded = null;
  try {
    const currentVersion = await readVersion(CANONICAL);
    if (hasSkill(CANONICAL) && !force) {
      console.log(
        `Skill already installed${currentVersion ? ` (${currentVersion})` : ""}; use --force to refresh.`,
      );
    } else {
      let source = localSource;
      let version = null;
      if (source) {
        if (!hasSkill(source)) throw new Error(`${source} does not contain SKILL.md`);
        version = await readVersion(source);
        console.log(`Installing from ${source}`);
      } else {
        downloaded = await downloadSkill();
        source = downloaded.directory;
        version = (await readVersion(source)) ?? downloaded.version;
        console.log(`Downloaded modern-web-guidance ${downloaded.version} from npm`);
      }
      await rm(CANONICAL, { recursive: true, force: true });
      await mkdir(dirname(CANONICAL), { recursive: true });
      await cp(source, CANONICAL, { recursive: true });
      console.log(`Installed skill${version ? ` ${version}` : ""} to ${CANONICAL}`);
    }
  } finally {
    if (downloaded) await downloaded.cleanup();
  }
  await linkClaude();
  await check();
}
