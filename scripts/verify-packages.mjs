#!/usr/bin/env node
/**
 * Verify the npm tarballs for both workspace packages.
 *
 * Packs `@pterosaurscannotfly/bdesign` and `@pterosaurscannotfly/bdesign-react` into a temp directory with
 * `pnpm pack`, then inspects the archives with `tar`:
 *   - every required file is present and no source/test/script files leaked in
 *   - every `exports` target in the packed manifest resolves inside the tarball
 *   - the packed manifest has the expected name, version, license, repository directory
 *     and `publishConfig.access = "public"`
 *   - react's packed dependency on `@pterosaurscannotfly/bdesign` was rewritten from `workspace:*`
 *     to the tokens version
 *   - generated CSS and declarations contain the expected tokens, classes and exports
 *
 * Run after both package builds:
 *   pnpm --filter @pterosaurscannotfly/bdesign run build &&
 *     pnpm --filter @pterosaurscannotfly/bdesign-react run build &&
 *     node scripts/verify-packages.mjs
 *
 * The repo is never modified; the temp directory is removed in `finally`.
 */
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const EXPECTED_LICENSE = "MIT";
const BUILD_HINT =
  "run package builds first: pnpm --filter @pterosaurscannotfly/bdesign run build && " +
  "pnpm --filter @pterosaurscannotfly/bdesign-react run build";

const PACKAGES = [
  {
    label: "tokens",
    name: "@pterosaurscannotfly/bdesign",
    directory: "packages/tokens",
    requiredEntries: [
      "package/package.json",
      "package/src/styles.css",
      "package/src/tailwind.css",
      "package/src/tokens.json",
      "package/src/tokens.d.ts",
      "package/README.md",
    ],
    forbiddenEntries: [/^package\/(?:scripts|tests?|node_modules)(?:\/|$)/],
  },
  {
    label: "react",
    name: "@pterosaurscannotfly/bdesign-react",
    directory: "packages/react",
    requiredEntries: [
      "package/package.json",
      "package/dist/index.js",
      "package/dist/index.d.ts",
      "package/dist/styles.css",
    ],
    forbiddenEntries: [
      /^package\/src(?:\/|$)/,
      /\.test\.[^/]+$/,
      /\.demo\.[^/]+$/,
      /\.meta\.json$/,
      /\/components\//,
    ],
  },
];

const PREBUILT_FILES = [
  "packages/tokens/src/styles.css",
  "packages/tokens/src/tailwind.css",
  "packages/tokens/src/tokens.json",
  "packages/tokens/src/tokens.d.ts",
  "packages/react/dist/index.js",
  "packages/react/dist/index.d.ts",
  "packages/react/dist/styles.css",
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    ...options,
  });
  if (result.error) {
    throw new Error(`failed to run ${command} ${args.join(" ")}: ${result.error.message}`);
  }
  return result;
}

function listTar(tarball) {
  const result = run("tar", ["-tzf", tarball]);
  assert(result.status === 0, `tar -tzf failed for ${tarball}: ${result.stderr.trim()}`);
  return new Set(
    result.stdout
      .split(/\r?\n/)
      .filter(Boolean)
      .map((entry) => entry.replace(/^\.\//, "")),
  );
}

function readTarFile(tarball, entry) {
  const result = run("tar", ["-xOzf", tarball, entry]);
  assert(result.status === 0, `cannot read ${entry} from ${tarball}: ${result.stderr.trim()}`);
  return result.stdout;
}

function exportTargets(exportsField) {
  const targets = [];
  const visit = (value) => {
    if (typeof value === "string") {
      targets.push(value);
    } else if (value && typeof value === "object") {
      for (const child of Object.values(value)) visit(child);
    }
  };
  visit(exportsField);
  return targets;
}

function exportedNames(declarations) {
  const names = new Set();
  for (const match of declarations.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)) {
    for (const raw of match[1].split(",")) {
      const part = raw.trim().replace(/^type\s+/, "");
      if (!part) continue;
      const [local, alias] = part.split(/\s+as\s+/).map((name) => name.trim());
      names.add(alias || local);
    }
  }
  for (const match of declarations.matchAll(
    /export\s+(?:declare\s+)?(?:function|const|class)\s+([A-Za-z0-9_$]+)/g,
  )) {
    names.add(match[1]);
  }
  return names;
}

function packPackage(pkg, root, tempRoot) {
  const destination = join(tempRoot, `${pkg.label}-pack`);
  mkdirSync(destination, { recursive: true });
  const result = run("pnpm", ["--filter", pkg.name, "pack", "--pack-destination", destination], {
    cwd: root,
  });
  assert(
    result.status === 0,
    `pnpm pack failed for ${pkg.name}: ${(result.stderr || result.stdout).trim()}`,
  );
  const tarballs = readdirSync(destination).filter((name) => name.endsWith(".tgz"));
  assert(tarballs.length === 1, `expected one tarball for ${pkg.name}, found ${tarballs.length}`);
  return join(destination, tarballs[0]);
}

function readPackedManifest(pkg, tarball) {
  const raw = readTarFile(tarball, "package/package.json");
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`${pkg.name}: packed package.json is not valid JSON: ${error.message}`);
  }
}

function verifyEntries(pkg, files) {
  for (const entry of pkg.requiredEntries) {
    assert(files.has(entry), `${pkg.name}: tarball is missing ${entry}`);
  }
  for (const entry of files) {
    for (const pattern of pkg.forbiddenEntries) {
      assert(
        !pattern.test(entry),
        `${pkg.name}: tarball must not contain ${entry} (matched ${pattern})`,
      );
    }
  }
}

function verifyExports(pkg, manifest, files) {
  const targets = exportTargets(manifest.exports);
  assert(targets.length > 0, `${pkg.name}: packed manifest has no exports`);
  for (const target of targets) {
    assert(
      target.startsWith("./"),
      `${pkg.name}: export target "${target}" must be a relative "./" path`,
    );
    const entry = `package/${target.slice(2)}`;
    assert(files.has(entry), `${pkg.name}: export target "${target}" is missing (${entry})`);
  }
}

function verifyCommonManifest(pkg, manifest, expectedVersion) {
  assert(
    manifest.name === pkg.name,
    `${pkg.name}: packed name is ${JSON.stringify(manifest.name)}`,
  );
  assert(
    manifest.version === expectedVersion,
    `${pkg.name}: packed version is ${JSON.stringify(manifest.version)}, expected ${expectedVersion}`,
  );
  assert(
    manifest.publishConfig?.access === "public",
    `${pkg.name}: packed publishConfig.access is ${JSON.stringify(
      manifest.publishConfig?.access,
    )}, expected "public"`,
  );
  assert(
    manifest.license === EXPECTED_LICENSE,
    `${pkg.name}: packed license is ${JSON.stringify(manifest.license)}, expected ${EXPECTED_LICENSE}`,
  );
  assert(
    manifest.repository?.directory === pkg.directory,
    `${pkg.name}: packed repository.directory is ${JSON.stringify(
      manifest.repository?.directory,
    )}, expected "${pkg.directory}"`,
  );
}

function verifyTokensContents(tarball) {
  const styles = readTarFile(tarball, "package/src/styles.css");
  assert(
    styles.includes("--surface-page"),
    "@pterosaurscannotfly/bdesign: src/styles.css is missing the --surface-page token",
  );

  const tailwind = readTarFile(tarball, "package/src/tailwind.css");
  assert(
    tailwind.includes("--color-surface-page"),
    "@pterosaurscannotfly/bdesign: src/tailwind.css is missing the --color-surface-page mapping",
  );

  const tokensRaw = readTarFile(tarball, "package/src/tokens.json");
  let tokens;
  try {
    tokens = JSON.parse(tokensRaw);
  } catch (error) {
    throw new Error(
      `@pterosaurscannotfly/bdesign: src/tokens.json is not valid JSON: ${error.message}`,
    );
  }
  assert(
    tokens !== null && typeof tokens === "object",
    "@pterosaurscannotfly/bdesign: src/tokens.json must parse to an object",
  );

  const declarations = readTarFile(tarball, "package/src/tokens.d.ts");
  assert(declarations.trim().length > 0, "@pterosaurscannotfly/bdesign: src/tokens.d.ts is empty");
}

function verifyReactContents(pkg, manifest, tarball, tokensVersion) {
  const dependency = manifest.dependencies?.["@pterosaurscannotfly/bdesign"];
  assert(
    typeof dependency === "string" && dependency.length > 0,
    `${pkg.name}: packed dependencies["@pterosaurscannotfly/bdesign"] is missing`,
  );
  assert(
    !/^(?:workspace|file|link):/.test(dependency),
    `${pkg.name}: packed dependency on @pterosaurscannotfly/bdesign is unresolved (${JSON.stringify(
      dependency,
    )})`,
  );
  assert(
    dependency === tokensVersion,
    `${pkg.name}: packed dependency on @pterosaurscannotfly/bdesign is ${JSON.stringify(
      dependency,
    )}, expected ${JSON.stringify(tokensVersion)}`,
  );

  for (const peer of ["react", "react-dom"]) {
    assert(
      manifest.peerDependencies?.[peer],
      `${pkg.name}: packed peerDependencies["${peer}"] is missing`,
    );
  }

  const bundle = readTarFile(tarball, "package/dist/index.js");
  assert(
    bundle.trimStart().startsWith('"use client"'),
    `${pkg.name}: dist/index.js must start with "use client"`,
  );

  const styles = readTarFile(tarball, "package/dist/styles.css");
  for (const marker of [
    "--surface-page",
    ".md-state",
    "--button-primary-bg",
    "bg-button-primary-bg",
  ]) {
    assert(styles.includes(marker), `${pkg.name}: dist/styles.css is missing ${marker}`);
  }

  const declarations = readTarFile(tarball, "package/dist/index.d.ts");
  assert(declarations.trim().length > 0, `${pkg.name}: dist/index.d.ts is empty`);
  const names = exportedNames(declarations);
  for (const name of ["Button", "Dialog", "Chat"]) {
    assert(names.has(name), `${pkg.name}: dist/index.d.ts does not export ${name}`);
  }

  return dependency;
}

function main() {
  const root = process.cwd();
  assert(
    existsSync(join(root, "packages/tokens/package.json")) &&
      existsSync(join(root, "packages/react/package.json")),
    "run this script from the repository root",
  );

  for (const file of PREBUILT_FILES) {
    assert(existsSync(join(root, file)), `${file} is missing — ${BUILD_HINT}`);
  }

  const sourceManifests = PACKAGES.map((pkg) => {
    const source = JSON.parse(readFileSync(join(root, pkg.directory, "package.json"), "utf8"));
    assert(source.name === pkg.name, `${pkg.directory}/package.json name is ${source.name}`);
    assert(
      typeof source.version === "string" && /^\d+\.\d+\.\d+/.test(source.version),
      `${pkg.name}: source version ${JSON.stringify(source.version)} is not semver`,
    );
    return source;
  });
  const [tokensSource, reactSource] = sourceManifests;
  assert(
    tokensSource.version === reactSource.version,
    `source package versions differ: ${tokensSource.version} vs ${reactSource.version}`,
  );
  const expectedVersion = tokensSource.version;

  let tempRoot;
  try {
    tempRoot = mkdtempSync(join(tmpdir(), "bdesign-verify-packages-"));
    const results = [];
    let tokensVersion;

    for (const pkg of PACKAGES) {
      const tarball = packPackage(pkg, root, tempRoot);
      const files = listTar(tarball);
      const manifest = readPackedManifest(pkg, tarball);

      verifyEntries(pkg, files);
      verifyExports(pkg, manifest, files);
      verifyCommonManifest(pkg, manifest, expectedVersion);

      let dependency;
      if (pkg.label === "tokens") {
        verifyTokensContents(tarball);
        tokensVersion = manifest.version;
      } else {
        dependency = verifyReactContents(pkg, manifest, tarball, tokensVersion);
      }

      const fileCount = [...files].filter((entry) => !entry.endsWith("/")).length;
      results.push({
        name: manifest.name,
        version: manifest.version,
        tarball,
        bytes: statSync(tarball).size,
        fileCount,
        dependency,
      });
    }

    const [tokens, react] = results;
    assert(
      tokens.version === react.version,
      `packed versions differ: ${tokens.version} vs ${react.version}`,
    );

    console.log("verify-packages passed:");
    for (const result of results) {
      const suffix = result.dependency ? `, bdesign dep ${result.dependency}` : "";
      console.log(
        `  ${result.name}@${result.version} — ${result.fileCount} files, ` +
          `${result.bytes} bytes${suffix}`,
      );
    }
  } finally {
    if (tempRoot) rmSync(tempRoot, { recursive: true, force: true });
  }
}

try {
  main();
} catch (error) {
  console.error(`verify-packages failed: ${error.message}`);
  process.exitCode = 1;
}
