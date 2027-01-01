#!/usr/bin/env node
/**
 * Deploy the static docs export to `bdesign.bignose.xyz` on `seoul-derp`.
 *
 * Builds the site, streams `apps/docs/out` over SSH into a staging directory,
 * swaps it into `/var/www/bdesign` and checks the live URL responds.
 *
 * Usage:
 *   pnpm deploy:docs              build, upload, verify
 *   pnpm deploy:docs --skip-build upload an existing `apps/docs/out`, verify
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { allowsSameOriginFraming } from "../apps/docs/scripts/lib/security-headers.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(ROOT, "apps/docs/out");
const HOST = "seoul-derp";
const REMOTE_ROOT = "/var/www/bdesign";
const SITE = "https://bdesign.bignose.xyz/";
const PREVIEW_URL = "https://bdesign.bignose.xyz/templates/ai-chat/app/";

const args = new Set(process.argv.slice(2));

if (args.has("--help") || args.has("-h")) {
  console.log("Usage: pnpm deploy:docs [--skip-build]");
  process.exit(0);
}

const unknown = [...args].filter((arg) => arg !== "--skip-build");
if (unknown.length > 0) fail(`unknown option ${unknown.join(", ")}`);

function fail(message) {
  console.error(`deploy:docs: ${message}`);
  process.exit(1);
}

function run(command, commandArgs, options = {}) {
  const result = spawnSync(command, commandArgs, { cwd: ROOT, stdio: "inherit", ...options });
  if (result.error) fail(`${command} could not start: ${result.error.message}`);
  if (result.status !== 0) fail(`${command} exited with status ${result.status}`);
  return result;
}

if (!args.has("--skip-build")) {
  console.log("deploy:docs: building the docs site…");
  run("pnpm", ["docs:build"]);
}

if (!existsSync(resolve(OUT, "index.html"))) {
  fail(`${OUT} has no index.html — run without --skip-build or run pnpm docs:build first`);
}

console.log(`deploy:docs: checking SSH access to ${HOST}…`);
run("ssh", ["-o", "BatchMode=yes", HOST, "true"]);

function remoteSwap(root) {
  return `
set -euo pipefail
root='${root}'
stage="$(mktemp -d /var/www/bdesign.new.XXXXXX)"
prev="/var/www/bdesign.prev"
trap 'rm -rf "$stage"' EXIT
tar -xzf - -C "$stage"
owner="$(stat -c '%u:%g' "$root")"
chown -R "$owner" "$stage"
rm -rf "$prev"
mv "$root" "$prev"
if ! mv "$stage" "$root"; then
  mv "$prev" "$root"
  exit 1
fi
trap - EXIT
rm -rf "$prev"
`;
}

console.log(`deploy:docs: uploading ${OUT} to ${HOST}:${REMOTE_ROOT}…`);
run("bash", [
  "-c",
  'set -o pipefail; tar -czf - -C "$1" . | ssh -o BatchMode=yes "$2" "$3"',
  "bash",
  OUT,
  HOST,
  remoteSwap(REMOTE_ROOT),
]);

console.log(`deploy:docs: verifying ${SITE}…`);
const probe = spawnSync("curl", ["-fsS", "-o", "/dev/null", "-w", "%{http_code}", SITE], {
  encoding: "utf8",
});
if (probe.status !== 0 || probe.stdout.trim() !== "200") {
  fail(
    `${SITE} returned ${probe.stdout.trim() || "no response"} — the files are live, check nginx`,
  );
}

// The template page embeds the built app in a same-origin iframe, so the live
// vhost must not send X-Frame-Options: DENY (or a frame-ancestors directive
// that excludes 'self') on the preview route.
const previewProbe = spawnSync("curl", ["-fsS", "-o", "/dev/null", "-D", "-", PREVIEW_URL], {
  encoding: "utf8",
});
if (previewProbe.status !== 0) {
  fail(`${PREVIEW_URL} did not respond — the template preview cannot load`);
}
const previewHeaders = {};
for (const line of previewProbe.stdout.split(/\r?\n/)) {
  const separator = line.indexOf(":");
  if (separator <= 0) continue;
  const name = line.slice(0, separator).trim().toLowerCase();
  const value = line.slice(separator + 1).trim();
  if (name) previewHeaders[name] = value;
}
if (
  !allowsSameOriginFraming({
    "X-Frame-Options": previewHeaders["x-frame-options"],
    "Content-Security-Policy": previewHeaders["content-security-policy"],
  })
) {
  fail(
    `${PREVIEW_URL} blocks same-origin framing (x-frame-options: ${previewHeaders["x-frame-options"] ?? "absent"}, content-security-policy: ${previewHeaders["content-security-policy"] ?? "absent"}) — template preview iframe cannot render`,
  );
}

console.log(`deploy:docs: deployed ${SITE}`);
