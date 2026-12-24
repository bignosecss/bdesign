#!/usr/bin/env node
/**
 * Hermetic smoke test for the official shadcn CLI against the generated registry.
 *
 * The registry is served over 127.0.0.1, dependencies are symlinked into a temporary fixture, and
 * PATH traps prove no package manager is invoked. The fixture verifies custom aliases, import
 * rewriting, CSS injection, idempotency, TypeScript compilation, and Tailwind v4 compilation.
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { clearTimeout, setTimeout } from "node:timers";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import {
  APP_DIR,
  listModuleSpecifiers,
  packageRootForSpecifier,
  REGISTRY_OUT_DIR,
  REPO_DIR,
  TOKENS_PACKAGE,
} from "./gen-shadcn-registry.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SHADCN_VERSION = "4.24.1";
const SHADCN_BIN = join(APP_DIR, "node_modules", ".bin", "shadcn");
const TSX_BIN = join(APP_DIR, "node_modules", "typescript", "bin", "tsc");
const REQUESTED_ITEMS = [
  "@bdesign/button",
  "@bdesign/field",
  "@bdesign/input",
  "@bdesign/dialog",
  "@bdesign/hover-card",
  "@bdesign/chat-tool-call",
  "@bdesign/chat-message",
  "@bdesign/skeleton",
  "@bdesign/ask-user-question",
];
const REQUESTED_UI_NAMES = REQUESTED_ITEMS.map((item) => item.replace("@bdesign/", ""));

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

function writeJson(file, value) {
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function spawnCheckedAsync(command, args, options, label) {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(command, args, {
      stdio: ["ignore", "pipe", "pipe"],
      ...options,
    });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, 180_000);
    child.on("error", (error) => {
      clearTimeout(timer);
      rejectPromise(error);
    });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      if (timedOut) {
        rejectPromise(
          new Error(`${label} timed out\n--- stdout ---\n${stdout}\n--- stderr ---\n${stderr}`),
        );
        return;
      }
      if (code !== 0) {
        rejectPromise(
          new Error(
            `${label} failed with exit ${code ?? signal}\n--- stdout ---\n${stdout}\n--- stderr ---\n${stderr}`,
          ),
        );
        return;
      }
      resolvePromise({ stdout, stderr });
    });
  });
}

function walkFiles(root) {
  if (!existsSync(root)) return [];
  const files = [];
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile()) files.push(path);
    }
  };
  visit(root);
  return files.sort();
}

function posixRelative(root, file) {
  return relative(root, file).split(sep).join("/");
}

function countOccurrences(haystack, needle) {
  let count = 0;
  let index = 0;
  while ((index = haystack.indexOf(needle, index)) !== -1) {
    count += 1;
    index += needle.length;
  }
  return count;
}

function normalizeCss(value) {
  return value.replace(/\s+/g, " ").trim();
}

function findInstalledPackage(packageName) {
  const candidates = [
    join(REPO_DIR, "packages/react/node_modules", packageName),
    join(APP_DIR, "node_modules", packageName),
    join(REPO_DIR, "node_modules", packageName),
  ];
  const found = candidates.find((candidate) => existsSync(join(candidate, "package.json")));
  if (!found) throw new Error(`could not find workspace package ${packageName}`);
  return realpathSync(found);
}

function linkPackage(fixtureDir, packageName, sourceDir) {
  const target = join(fixtureDir, "node_modules", ...packageName.split("/"));
  mkdirSync(dirname(target), { recursive: true });
  symlinkSync(sourceDir, target, "dir");
}

function installFixtureDependencies(fixtureDir) {
  const packages = [
    "react",
    "react-dom",
    "@types/react",
    "@types/react-dom",
    "clsx",
    "tailwind-merge",
    "class-variance-authority",
    "@base-ui-components/react",
    "tailwindcss",
    "@tailwindcss/cli",
  ];
  for (const packageName of packages) {
    linkPackage(fixtureDir, packageName, findInstalledPackage(packageName));
  }
  linkPackage(fixtureDir, TOKENS_PACKAGE, realpathSync(join(REPO_DIR, "packages/tokens")));
}

function writePathTraps(trapBin, markerFile) {
  mkdirSync(trapBin, { recursive: true });
  const script = `#!/bin/sh\nprintf '%s\\n' "$0" >> "$BDESIGN_SMOKE_TRAP_MARKER"\nexit 99\n`;
  for (const command of ["pnpm", "npm", "npx", "yarn", "bun", "deno", "corepack"]) {
    const file = join(trapBin, command);
    writeFileSync(file, script, "utf8");
    chmodSync(file, 0o755);
  }
  if (existsSync(markerFile)) rmSync(markerFile);
}

function fixtureEnvironment(trapBin, markerFile) {
  const path = `${trapBin}${process.platform === "win32" ? ";" : ":"}${process.env.PATH ?? ""}`;
  return {
    ...process.env,
    PATH: path,
    BDESIGN_SMOKE_TRAP_MARKER: markerFile,
    NO_COLOR: "1",
    FORCE_COLOR: "0",
    NPM_CONFIG_OFFLINE: "true",
    COREPACK_ENABLE_NETWORK: "0",
  };
}

async function startRegistryServer() {
  const requests = [];
  const server = createServer((request, response) => {
    const requestUrl = new URL(request.url ?? "/", "http://127.0.0.1");
    const method = request.method ?? "GET";
    const match = /^\/r\/([a-z0-9-]+\.json)$/.exec(requestUrl.pathname);
    if (!match) {
      requests.push({ method, path: requestUrl.pathname, status: 404 });
      response.writeHead(404, { "content-type": "application/json; charset=utf-8" });
      response.end('{"error":"not found"}');
      return;
    }
    const file = join(REGISTRY_OUT_DIR, match[1]);
    if (!existsSync(file)) {
      requests.push({ method, path: requestUrl.pathname, status: 404 });
      response.writeHead(404, { "content-type": "application/json; charset=utf-8" });
      response.end('{"error":"not found"}');
      return;
    }
    const body = readFileSync(file);
    requests.push({ method, path: requestUrl.pathname, status: 200 });
    response.writeHead(200, {
      "content-type": "application/json; charset=utf-8",
      "content-length": body.length,
      "cache-control": "no-store",
    });
    response.end(body);
  });

  await new Promise((resolveListen, rejectListen) => {
    server.once("error", rejectListen);
    server.listen(0, "127.0.0.1", resolveListen);
  });
  const address = server.address();
  if (!address || typeof address === "string") {
    server.close();
    throw new Error("local registry server did not expose a TCP port");
  }
  return {
    port: address.port,
    requests,
    close: async () => {
      server.closeAllConnections?.();
      await new Promise((resolveClose) => server.close(resolveClose));
    },
  };
}

function readTailwindCli() {
  const packageDir = join(REPO_DIR, "packages/react/node_modules/@tailwindcss/cli");
  const packageJson = readJson(join(packageDir, "package.json"));
  const bin = typeof packageJson.bin === "string" ? packageJson.bin : packageJson.bin?.tailwindcss;
  if (typeof bin !== "string") throw new Error("could not locate the @tailwindcss/cli binary");
  return resolve(packageDir, bin);
}

function collectDependencyClosure(catalog, roots) {
  const byName = new Map(catalog.items.map((item) => [item.name, item]));
  const seen = new Set();
  const visit = (name) => {
    if (seen.has(name)) return;
    const item = byName.get(name);
    if (!item) throw new Error(`registry dependency "${name}" is missing from registry.json`);
    seen.add(name);
    for (const dependency of item.registryDependencies ?? []) {
      visit(dependency.slice("@bdesign/".length));
    }
  };
  for (const root of roots) visit(root);
  return seen;
}

function resolveFixtureImport(fixtureDir, specifier) {
  const base = join(fixtureDir, "src", specifier.slice(2));
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    join(base, "index.ts"),
    join(base, "index.tsx"),
  ];
  return candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
}

function scanFixtureImports(fixtureDir, declaredPackages) {
  const sourceFiles = walkFiles(join(fixtureDir, "src")).filter((file) =>
    /\.(?:ts|tsx)$/.test(file),
  );
  let internalImports = 0;
  let packageImports = 0;
  for (const file of sourceFiles) {
    const source = readFileSync(file, "utf8");
    for (const specifier of listModuleSpecifiers(source, file)) {
      assert.ok(
        !specifier.startsWith("."),
        `${posixRelative(fixtureDir, file)} has relative import "${specifier}"`,
      );
      assert.ok(
        !specifier.startsWith("@/lib/"),
        `${posixRelative(fixtureDir, file)} kept default @/lib alias in "${specifier}"`,
      );
      assert.ok(
        !specifier.startsWith("@/components/ui/"),
        `${posixRelative(fixtureDir, file)} kept default @/components/ui alias in "${specifier}"`,
      );
      assert.ok(
        !specifier.startsWith("@/registry/"),
        `${posixRelative(fixtureDir, file)} uses forbidden @/registry alias in "${specifier}"`,
      );
      if (specifier.startsWith("@/components/")) {
        assert.ok(
          specifier.startsWith("@/components/primitives/"),
          `${posixRelative(fixtureDir, file)} bypasses the custom ui alias in "${specifier}"`,
        );
      }
      if (specifier.startsWith("@/")) {
        internalImports += 1;
        assert.ok(
          resolveFixtureImport(fixtureDir, specifier),
          `${posixRelative(fixtureDir, file)} import "${specifier}" does not resolve`,
        );
        continue;
      }
      const packageRoot = packageRootForSpecifier(specifier);
      assert.ok(packageRoot, `cannot classify import "${specifier}"`);
      assert.ok(
        packageRoot === "react" || packageRoot === "react-dom" || declaredPackages.has(packageRoot),
        `${posixRelative(fixtureDir, file)} imports undeclared package "${packageRoot}"`,
      );
      packageImports += 1;
    }
  }
  return { files: sourceFiles.length, internalImports, packageImports };
}

function ruleHasDeclaration(rule, property, value) {
  let found = false;
  rule.walkDecls((declaration) => {
    if (declaration.prop !== property) return;
    const actual = `${normalizeCss(declaration.value)}${
      declaration.important ? " !important" : ""
    }`;
    if (actual === normalizeCss(value)) {
      found = true;
    }
  });
  return found;
}

function hasRuleInAtRule(root, atRuleName, atRuleParams, selector, property, value) {
  let found = false;
  root.walkAtRules(atRuleName, (atRule) => {
    if (normalizeCss(atRule.params) !== atRuleParams) return;
    atRule.walkRules((rule) => {
      if (normalizeCss(rule.selector) !== selector) return;
      if (!property || ruleHasDeclaration(rule, property, value)) found = true;
    });
  });
  return found;
}

function hasRuleInLayer(root, layerParams, selector) {
  let found = false;
  root.walkAtRules("layer", (atRule) => {
    if (normalizeCss(atRule.params) !== layerParams) return;
    atRule.walkRules((rule) => {
      if (normalizeCss(rule.selector) === selector) found = true;
    });
  });
  return found;
}

function cssContainsRuleUnderMedia(root, mediaParams, predicate) {
  let found = false;
  root.walkAtRules("media", (atRule) => {
    if (normalizeCss(atRule.params) !== mediaParams) return;
    atRule.walkRules((rule) => {
      if (predicate(rule)) found = true;
    });
  });
  return found;
}

function validateInjectedCss(cssText) {
  const root = postcss.parse(cssText);
  assert.ok(
    hasRuleInLayer(root, "components", ".md-state"),
    "base CSS must inject .md-state inside @layer components",
  );
  assert.ok(
    hasRuleInAtRule(
      root,
      "media",
      "(prefers-reduced-motion: reduce)",
      ".md-state::after",
      "transition",
      "none",
    ),
    "base CSS reduced-motion rule must keep .md-state::after { transition: none } under @media",
  );
  assert.ok(
    hasRuleInLayer(root, "components", ".bds-chat-shimmer-text"),
    "chat CSS must inject .bds-chat-shimmer-text inside @layer components",
  );
  assert.ok(
    hasRuleInLayer(root, "components", ".bds-chat-skeleton-surface"),
    "chat CSS must inject .bds-chat-skeleton-surface inside @layer components",
  );

  let shimmerTheme = false;
  root.walkDecls("--animate-chat-shimmer", (declaration) => {
    if (declaration.value.includes("chat-shimmer")) shimmerTheme = true;
  });
  assert.ok(shimmerTheme, "chat theme variable --animate-chat-shimmer must be injected");
  assert.ok(
    cssContainsRuleUnderMedia(root, "(prefers-reduced-motion: reduce)", (rule) => {
      const selector = normalizeCss(rule.selector);
      return (
        selector === ".bds-chat-shimmer-text" &&
        ruleHasDeclaration(rule, "background-image", "none")
      );
    }),
    "chat reduced-motion rule for .bds-chat-shimmer-text must be under @media",
  );
  assert.ok(
    cssContainsRuleUnderMedia(root, "(prefers-reduced-motion: reduce)", (rule) => {
      const selector = normalizeCss(rule.selector);
      return (
        selector.includes("::view-transition-group(*)") &&
        selector.includes("::view-transition-old(*)") &&
        selector.includes("::view-transition-new(*)") &&
        ruleHasDeclaration(rule, "animation", "none !important")
      );
    }),
    "view-transition reduced-motion rule must remain under @media",
  );
  assert.ok(
    hasRuleInAtRule(
      root,
      "media",
      "(forced-colors: active)",
      ".bds-chat-shimmer-text",
      "background-image",
      "none",
    ),
    "forced-colors rule for .bds-chat-shimmer-text must remain under @media",
  );

  let shimmerKeyframes = false;
  root.walkAtRules("keyframes", (atRule) => {
    if (normalizeCss(atRule.params) === "chat-shimmer") shimmerKeyframes = true;
  });
  assert.ok(shimmerKeyframes, "chat-styles must inject @keyframes chat-shimmer");
  return root;
}

function cssCounts(cssText) {
  const root = postcss.parse(cssText);
  const summary = {
    totalNodes: 0,
    importTailwind: 0,
    importTokensTailwind: 0,
    importTokensStyles: 0,
    themeInline: 0,
    layerComponents: 0,
    keyframesShimmer: 0,
    mdState: 0,
    mdStateAfter: 0,
    chatShimmerText: 0,
    reducedMotion: 0,
    forcedColors: 0,
  };
  root.walk((node) => {
    summary.totalNodes += 1;
    if (node.type === "atrule") {
      const params = normalizeCss(node.params);
      if (node.name === "import") {
        if (params === '"tailwindcss"') summary.importTailwind += 1;
        if (params === `"${TOKENS_PACKAGE}/tailwind.css"`) summary.importTokensTailwind += 1;
        if (params === `"${TOKENS_PACKAGE}/styles.css"`) summary.importTokensStyles += 1;
      }
      if (node.name === "theme" && params === "inline") summary.themeInline += 1;
      if (node.name === "layer" && params === "components") summary.layerComponents += 1;
      if (node.name === "keyframes" && params === "chat-shimmer") summary.keyframesShimmer += 1;
      if (node.name === "media" && params === "(prefers-reduced-motion: reduce)") {
        summary.reducedMotion += 1;
      }
      if (node.name === "media" && params === "(forced-colors: active)") summary.forcedColors += 1;
    } else if (node.type === "rule") {
      const selector = normalizeCss(node.selector);
      if (selector === ".md-state") summary.mdState += 1;
      if (selector === ".md-state::after") summary.mdStateAfter += 1;
      if (selector === ".bds-chat-shimmer-text") summary.chatShimmerText += 1;
    }
  });
  return summary;
}

async function main() {
  const cliPackage = readJson(join(APP_DIR, "node_modules/shadcn/package.json"));
  assert.equal(cliPackage.version, SHADCN_VERSION, "official shadcn CLI version must be pinned");
  assert.ok(existsSync(SHADCN_BIN), "official shadcn binary is missing");

  await spawnCheckedAsync(
    process.execPath,
    [join(HERE, "gen-shadcn-registry.mjs")],
    { cwd: APP_DIR },
    "registry generation",
  );

  const server = await startRegistryServer();
  let fixtureDir;
  try {
    fixtureDir = mkdtempSync(join(tmpdir(), "bdesign-registry-smoke-"));
    const packageJson = {
      name: "bdesign-registry-smoke-fixture",
      private: true,
      type: "module",
      dependencies: {
        "@base-ui-components/react": "1.0.0-rc.0",
        "@bignosecss/bdesign": `file:${resolve(REPO_DIR, "packages/tokens")}`,
        "class-variance-authority": "^0.7.1",
        clsx: "^2.1.1",
        react: "19.3.1",
        "react-dom": "19.3.1",
        "tailwind-merge": "^3.7.3",
      },
      devDependencies: {
        "@tailwindcss/cli": "^4.3.5",
        "@types/react": "^19.3.3",
        "@types/react-dom": "^19.3.0",
        tailwindcss: "^4.3.5",
        typescript: "5.9.3",
        vite: "^7.0.0",
      },
    };
    const packageJsonPath = join(fixtureDir, "package.json");
    writeJson(packageJsonPath, packageJson);
    writeJson(join(fixtureDir, "tsconfig.json"), {
      compilerOptions: {
        target: "ES2022",
        lib: ["DOM", "DOM.Iterable", "ES2022"],
        module: "ESNext",
        moduleResolution: "Bundler",
        jsx: "react-jsx",
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
        baseUrl: ".",
        paths: { "@/*": ["./src/*"] },
      },
      include: ["src"],
    });
    writeJson(join(fixtureDir, "components.json"), {
      $schema: "https://ui.shadcn.com/schema.json",
      style: "new-york",
      rsc: true,
      tsx: true,
      tailwind: {
        config: "",
        css: "src/app.css",
        baseColor: "neutral",
        cssVariables: true,
        prefix: "",
      },
      aliases: {
        components: "@/components",
        ui: "@/components/primitives",
        lib: "@/shared",
        utils: "@/shared/cn",
        hooks: "@/hooks",
      },
      iconLibrary: "lucide",
      registries: {
        "@bdesign": `http://127.0.0.1:${server.port}/r/{name}.json`,
      },
    });
    writeFileSync(join(fixtureDir, "vite.config.ts"), "export default {};\n", "utf8");
    writeFileSync(join(fixtureDir, ".gitignore"), "node_modules/\ndist.css\n", "utf8");
    mkdirSync(join(fixtureDir, "src"), { recursive: true });
    writeFileSync(join(fixtureDir, "src/app.css"), '@import "tailwindcss";\n', "utf8");
    installFixtureDependencies(fixtureDir);

    const trapBin = join(fixtureDir, ".trap-bin");
    const markerFile = join(fixtureDir, ".package-manager-called");
    writePathTraps(trapBin, markerFile);
    const cliEnv = fixtureEnvironment(trapBin, markerFile);

    const packageJsonBefore = readFileSync(packageJsonPath, "utf8");
    const cliArgs = ["add", "-y", "-s", "-c", fixtureDir, ...REQUESTED_ITEMS];
    await spawnCheckedAsync(
      SHADCN_BIN,
      cliArgs,
      { cwd: fixtureDir, env: cliEnv },
      "shadcn add matrix",
    );
    assert.equal(readFileSync(packageJsonPath, "utf8"), packageJsonBefore);
    assert.ok(!existsSync(markerFile), "shadcn invoked a package manager during add");

    const catalog = readJson(join(REGISTRY_OUT_DIR, "registry.json"));
    const closure = collectDependencyClosure(catalog, REQUESTED_UI_NAMES);
    let expectedFixtureFiles = 0;
    for (const name of closure) {
      const item = catalog.items.find((candidate) => candidate.name === name);
      for (const file of item?.files ?? []) {
        if (file.target.startsWith("@ui/")) {
          const target = join(fixtureDir, "src/components/primitives", file.target.slice(4));
          assert.ok(
            existsSync(target),
            `${name} UI file missing at ${posixRelative(fixtureDir, target)}`,
          );
          expectedFixtureFiles += 1;
        } else if (file.target.startsWith("@lib/")) {
          const target = join(fixtureDir, "src/shared", file.target.slice(5));
          assert.ok(
            existsSync(target),
            `${name} lib file missing at ${posixRelative(fixtureDir, target)}`,
          );
          expectedFixtureFiles += 1;
        }
      }
    }
    for (const slug of REQUESTED_UI_NAMES) {
      const file = join(fixtureDir, "src/components/primitives", `${slug}.tsx`);
      assert.ok(
        existsSync(file),
        `requested component ${slug} was not written to the custom ui alias`,
      );
      assert.ok(readFileSync(file, "utf8").startsWith('"use client";'));
    }
    for (const libFile of ["as-child.ts", "chat-shared.tsx", "cn.ts", "slot.tsx"]) {
      assert.ok(
        existsSync(join(fixtureDir, "src/shared", libFile)),
        `expected shared lib ${libFile} at the custom lib alias`,
      );
    }
    assert.ok(!existsSync(join(fixtureDir, "src/components/ui")));
    assert.ok(!existsSync(join(fixtureDir, "src/lib")));

    const declaredDependencies = Object.keys(packageJson.dependencies);
    const declaredDevDependencies = Object.keys(packageJson.devDependencies);
    const declaredPackages = new Set([...declaredDependencies, ...declaredDevDependencies]);
    const importSummary = scanFixtureImports(fixtureDir, declaredPackages);

    const appCssPath = join(fixtureDir, "src/app.css");
    const firstCss = readFileSync(appCssPath, "utf8");
    assert.ok(firstCss.trimStart().startsWith('@import "tailwindcss";'));
    assert.equal(
      countOccurrences(firstCss, `@import "${TOKENS_PACKAGE}/tailwind.css"`),
      1,
      "token tailwind import must be injected once",
    );
    assert.equal(
      countOccurrences(firstCss, `@import "${TOKENS_PACKAGE}/styles.css"`),
      1,
      "token styles import must be injected once",
    );
    for (const marker of [
      "--animate-chat-shimmer:",
      "@keyframes chat-shimmer",
      ".bds-chat-shimmer-text",
      "@media (prefers-reduced-motion: reduce)",
      "@media (forced-colors: active)",
      "::view-transition-group(*)",
    ]) {
      assert.ok(firstCss.includes(marker), `app.css is missing ${marker}`);
    }
    validateInjectedCss(firstCss);
    const firstCssCounts = cssCounts(firstCss);
    assert.equal(firstCssCounts.importTailwind, 1);
    assert.equal(firstCssCounts.importTokensTailwind, 1);
    assert.equal(firstCssCounts.importTokensStyles, 1);
    assert.equal(firstCssCounts.themeInline, 1);
    assert.equal(firstCssCounts.layerComponents, 1);
    assert.equal(firstCssCounts.keyframesShimmer, 1);

    const sourceFilesAfterFirst = walkFiles(join(fixtureDir, "src")).map((file) =>
      posixRelative(fixtureDir, file),
    );
    const packageJsonAfterFirst = readFileSync(packageJsonPath, "utf8");
    const requestsAfterFirst = server.requests.length;
    await spawnCheckedAsync(
      SHADCN_BIN,
      ["add", "-y", "-s", "-c", fixtureDir, "@bdesign/chat-message"],
      { cwd: fixtureDir, env: cliEnv },
      "shadcn add idempotency re-run",
    );
    assert.equal(readFileSync(packageJsonPath, "utf8"), packageJsonAfterFirst);
    assert.ok(!existsSync(markerFile), "shadcn invoked a package manager during re-run");
    assert.deepEqual(
      walkFiles(join(fixtureDir, "src")).map((file) => posixRelative(fixtureDir, file)),
      sourceFilesAfterFirst,
      "idempotent re-run must not add or remove files",
    );
    const secondCss = readFileSync(appCssPath, "utf8");
    assert.deepEqual(
      cssCounts(secondCss),
      firstCssCounts,
      "idempotent re-run changed injected CSS",
    );
    validateInjectedCss(secondCss);
    assert.equal(
      readFileSync(appCssPath, "utf8") === firstCss,
      true,
      "idempotent re-run must not alter app.css",
    );
    assert.ok(
      server.requests.length > requestsAfterFirst,
      "idempotent re-run did not fetch registry items",
    );

    const uiFiles = readdirSync(join(fixtureDir, "src/components/primitives"))
      .filter((name) => /\.(?:ts|tsx)$/.test(name))
      .sort();
    const libFiles = readdirSync(join(fixtureDir, "src/shared"))
      .filter((name) => /\.(?:ts|tsx)$/.test(name))
      .sort();
    const entryLines = [
      ...uiFiles.map(
        (name) => `import "@/components/primitives/${name.replace(/\.(?:ts|tsx)$/, "")}";`,
      ),
      ...libFiles.map((name) => `import "@/shared/${name.replace(/\.(?:ts|tsx)$/, "")}";`),
      "",
      "export function SmokeProbe() {",
      '  return <div className="bg-button-primary-bg md-state animate-chat-shimmer" />;',
      "}",
      "",
    ];
    writeFileSync(join(fixtureDir, "src/entry.tsx"), entryLines.join("\n"), "utf8");

    await spawnCheckedAsync(
      process.execPath,
      [TSX_BIN, "--noEmit", "-p", "tsconfig.json"],
      { cwd: fixtureDir, env: cliEnv },
      "fixture tsc --noEmit",
    );

    const tailwindCli = readTailwindCli();
    await spawnCheckedAsync(
      process.execPath,
      [tailwindCli, "-i", "src/app.css", "-o", "dist.css"],
      { cwd: fixtureDir, env: cliEnv },
      "fixture Tailwind v4 compile",
    );
    const compiledCss = readFileSync(join(fixtureDir, "dist.css"), "utf8");
    const compiledRoot = postcss.parse(compiledCss);
    for (const token of [
      ".bg-button-primary-bg",
      ".md-state",
      ".animate-chat-shimmer",
      "@keyframes chat-shimmer",
      "--surface-page",
      ".bds-chat-shimmer-text",
    ]) {
      assert.ok(compiledCss.includes(token), `Tailwind output is missing ${token}`);
    }
    assert.ok(
      hasRuleInAtRule(
        compiledRoot,
        "media",
        "(prefers-reduced-motion: reduce)",
        ".md-state::after",
        "transition",
        "none",
      ),
      "compiled Tailwind CSS lost .md-state reduced-motion transition",
    );
    assert.ok(
      hasRuleInAtRule(
        compiledRoot,
        "media",
        "(forced-colors: active)",
        ".bds-chat-shimmer-text",
        "background-image",
        "none",
      ),
      "compiled Tailwind CSS lost forced-colors chat rule",
    );
    let compiledAnimation = false;
    compiledRoot.walkRules((rule) => {
      if (normalizeCss(rule.selector) === ".animate-chat-shimmer") {
        compiledRoot.walkAtRules("keyframes", (atRule) => {
          if (normalizeCss(atRule.params) === "chat-shimmer") compiledAnimation = true;
        });
      }
    });
    assert.ok(compiledAnimation, "compiled Tailwind CSS lost animate-chat-shimmer keyframes");

    assert.ok(server.requests.length > 0, "the local registry server received no requests");
    for (const request of server.requests) {
      assert.equal(request.method, "GET", `unexpected registry request method ${request.method}`);
      assert.ok(
        request.path.startsWith("/r/"),
        `registry request escaped local /r/: ${request.path}`,
      );
      assert.equal(request.status, 200, `local registry request failed: ${request.path}`);
    }
    assert.ok(
      !existsSync(markerFile),
      "a package manager was invoked at any point in the smoke test",
    );

    const uniqueRequests = new Set(server.requests.map((request) => request.path));
    console.log(
      `registry CLI smoke passed: shadcn ${SHADCN_VERSION}, ${REQUESTED_ITEMS.length} requested items, ` +
        `${closure.size} item closure, ${expectedFixtureFiles} files, ${importSummary.internalImports} alias imports, ` +
        `${importSummary.packageImports} package imports, ${uniqueRequests.size} local JSON fetches, ` +
        `no package-manager invocation, tsc + Tailwind v4 compile ok`,
    );
  } finally {
    if (fixtureDir) {
      rmSync(fixtureDir, { recursive: true, force: true });
    }
    await server.close();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exit(1);
});
