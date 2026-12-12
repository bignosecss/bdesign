#!/usr/bin/env node
/**
 * Extract one version's section from CHANGELOG.md for a GitHub Release.
 *
 * Usage: node scripts/release-notes.mjs <version> [previous-tag]
 * Set GITHUB_REPOSITORY to append a Full Changelog compare link.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

const [, , versionArg, previousTag = ""] = process.argv;
const version = (versionArg ?? "").replace(/^v/, "");

if (!/^\d+\.\d+\.\d+/.test(version)) {
  console.error("usage: node scripts/release-notes.mjs <version> [previous-tag]");
  process.exit(1);
}

const changelog = readFileSync(join(process.cwd(), "CHANGELOG.md"), "utf8");
const heading = new RegExp(`^## ${version.replaceAll(".", "\\.")}$`, "m");
const match = heading.exec(changelog);

if (!match) {
  console.error(`CHANGELOG.md has no section for ${version}`);
  process.exit(1);
}

const rest = changelog.slice(match.index + match[0].length);
const next = rest.search(/\n## /);
let body = (next === -1 ? rest : rest.slice(0, next)).trim();

// Changesets prefixes entries with the commit hash; that means nothing to a reader.
body = body.replace(/^- [0-9a-f]{7,40}: /gm, "- ");

if (!body) {
  console.error(`CHANGELOG.md section for ${version} is empty`);
  process.exit(1);
}

const repo = process.env.GITHUB_REPOSITORY;
let notes = `## ${version}\n\n${body}`;

if (repo && previousTag) {
  notes += `\n\n**Full Changelog**: https://github.com/${repo}/compare/${previousTag}...v${version}`;
}

console.log(notes);
