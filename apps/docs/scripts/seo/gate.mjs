#!/usr/bin/env node
/**
 * Local SEO gate runner: builds the docs export, serves it from the repo static
 * server on 127.0.0.1, audits it with urls.target.json and writes artifacts to
 * apps/docs/.seo-audit/<runId>. Exits with the audit verdict (0 only on PASS).
 *
 * Options: --skip-build (dev), --out <dir>, --urls <file>, --port <n>, --help.
 * The server is always stopped before exit. Final gate runs must not skip CWV.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..", "..", "..", "..");
const DOCS_OUT = join(REPO_ROOT, "apps", "docs", "out");
const SERVE_SCRIPT = join(REPO_ROOT, "apps", "docs", "scripts", "serve.mjs");
const AUDIT_SCRIPT = join(REPO_ROOT, "apps", "docs", "scripts", "seo", "audit.mjs");
const DEFAULT_URLS = join(REPO_ROOT, "apps", "docs", "seo", "urls.target.json");

const HELP = `Usage: node apps/docs/scripts/seo/gate.mjs [options]

Options:
  --skip-build    Reuse the existing apps/docs/out export (development only)
  --out <dir>     Artifact directory (default apps/docs/.seo-audit/<runId>)
  --urls <file>   Indexable URL set (default apps/docs/seo/urls.target.json)
  --port <n>      Static server port (default 4173)
  --validator-ssh <host>  Validate JSON-LD through this SSH host's egress (or env SEO_VALIDATOR_SSH)
  --help          Show this help
`;

function parseCli(argv) {
  const options = { skipBuild: false, help: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--skip-build") {
      options.skipBuild = true;
    } else if (
      arg === "--out" ||
      arg === "--urls" ||
      arg === "--port" ||
      arg === "--validator-ssh"
    ) {
      const value = argv[++index];
      if (!value) throw new Error(`missing value for ${arg}`);
      options[arg.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = value;
    } else if (
      arg.startsWith("--out=") ||
      arg.startsWith("--urls=") ||
      arg.startsWith("--port=") ||
      arg.startsWith("--validator-ssh=")
    ) {
      const [key, ...rest] = arg.slice(2).split("=");
      const name = key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
      options[name] = rest.join("=");
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }
  return options;
}

function runIdFor(date = new Date()) {
  return date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

function display(path) {
  const rel = relative(REPO_ROOT, path);
  return rel && !rel.startsWith("..") && !isAbsolute(rel) ? rel : path;
}

function runAuditProcess(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [AUDIT_SCRIPT, ...args], {
      cwd: REPO_ROOT,
      stdio: "inherit",
    });
    child.once("error", (error) => resolve({ status: 1, error }));
    child.once("exit", (code) => resolve({ status: code ?? 1, error: null }));
  });
}

async function startServer(port) {
  const origin = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [SERVE_SCRIPT], {
    cwd: REPO_ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, PORT: String(port) },
  });
  let output = "";
  child.stdout.on("data", (chunk) => {
    output += String(chunk);
  });
  child.stderr.on("data", (chunk) => {
    output += String(chunk);
  });
  let exited = false;
  let exitCode = null;
  child.once("exit", (code) => {
    exited = true;
    exitCode = code;
  });

  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (exited) {
      throw new Error(
        `static server exited before becoming ready (code ${exitCode}): ${output.trim()}`,
      );
    }
    try {
      const response = await fetch(`${origin}/`);
      if (response.ok) return { origin, child };
      if (response.status === 404) return { origin, child };
    } catch {
      // Server not listening yet.
    }
    await sleep(200);
  }
  child.kill("SIGTERM");
  throw new Error(`static server did not become ready: ${output.trim()}`);
}

async function stopServer(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  const exited = new Promise((resolve) => child.once("exit", resolve));
  child.kill("SIGTERM");
  const stopped = await Promise.race([exited.then(() => true), sleep(5000).then(() => false)]);
  if (!stopped) {
    child.kill("SIGKILL");
    await Promise.race([exited, sleep(2000)]);
  }
}

async function main() {
  let options;
  try {
    options = parseCli(process.argv.slice(2));
  } catch (error) {
    console.error(`seo gate: ${error.message}`);
    return 2;
  }
  if (options.help) {
    console.log(HELP);
    return 0;
  }

  if (!options.skipBuild) {
    console.log("seo gate: building docs export (pnpm run docs:build)");
    const build = spawnSync("pnpm", ["run", "docs:build"], {
      cwd: REPO_ROOT,
      stdio: "inherit",
    });
    if (build.status !== 0) {
      console.error(`seo gate: docs build failed (status ${build.status ?? "unknown"})`);
      return build.status ?? 1;
    }
  }
  if (!existsSync(join(DOCS_OUT, "index.html"))) {
    console.error(`seo gate: ${display(DOCS_OUT)}/index.html is missing; run without --skip-build`);
    return 1;
  }

  const port = Number(options.port ?? 4173);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    console.error("seo gate: --port must be a valid TCP port");
    return 2;
  }
  const runId = runIdFor();
  const outDir = options.out
    ? resolve(process.cwd(), options.out)
    : join(REPO_ROOT, "apps", "docs", ".seo-audit", runId);
  const urlsFile = options.urls ? resolve(process.cwd(), options.urls) : DEFAULT_URLS;

  let server = null;
  try {
    server = await startServer(port);
    console.log(`seo gate: serving ${display(DOCS_OUT)} at ${server.origin}`);
    const auditArgs = [
      "--origin",
      server.origin,
      "--urls",
      urlsFile,
      "--out",
      outDir,
      "--run-id",
      runId,
      "--static-dir",
      DOCS_OUT,
    ];
    if (options.validatorSsh) auditArgs.push("--validator-ssh", options.validatorSsh);
    const audit = await runAuditProcess(auditArgs);
    if (audit.error) console.error(`seo gate: audit failed to start: ${audit.error.message}`);
    console.log(`seo gate: artifacts at ${display(outDir)}`);
    return audit.status;
  } catch (error) {
    console.error(`seo gate: ${error.message}`);
    return 1;
  } finally {
    await stopServer(server?.child);
  }
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    console.error(`seo gate: ${error.message}`);
    process.exitCode = 1;
  });
