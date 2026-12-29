import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";
import ts from "typescript";
import { findLegacyNamespace } from "../../tools/eslint-plugin-bdesign/lib/api-shape.mjs";
import {
  parseExports,
  validateComponentApi,
} from "../../packages/react/scripts/component-contract.mjs";

export const SCENARIOS = {
  "add-multi-part-component": {
    prompt: "scenarios/add-multi-part-component.txt",
    componentName: "Tooltip",
    expectedParts: ["TooltipContent", "TooltipTrigger"],
    files: [
      "Tooltip.tsx",
      "Tooltip.meta.json",
      "Tooltip.demo.tsx",
      "Tooltip.demo.en.tsx",
      "Tooltip.test.tsx",
      "index.ts",
    ],
  },
  "dialog-usage-example": {
    prompt: "scenarios/dialog-usage-example.txt",
    targetPath: "examples/dialog-usage.tsx",
    requiredImports: [
      "Dialog",
      "DialogTrigger",
      "DialogContent",
      "DialogTitle",
      "DialogDescription",
      "DialogClose",
    ],
    requiredTags: [
      "Dialog",
      "DialogTrigger",
      "DialogContent",
      "DialogTitle",
      "DialogDescription",
      "DialogClose",
    ],
  },
};

export function listScenarios() {
  return Object.keys(SCENARIOS);
}

function posix(path) {
  return path.split(sep).join("/");
}

function collectFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (["node_modules", "dist", ".next", "out", "coverage"].includes(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) collectFiles(full, out);
    else if (/\.(?:tsx?|jsx?|json|md)$/.test(name)) out.push(full);
  }
  return out;
}

const EXEMPT_LEGACY = new Set([
  "apps/docs/content/en/changelog.json",
  "apps/docs/content/zh-CN/changelog.json",
  "apps/docs/lib/registry.ts",
]);

function scanLegacy(candidateDir) {
  const roots = [
    "packages/react/src",
    "apps/docs/app",
    "apps/docs/components",
    "apps/docs/lib",
    "apps/docs/content/en",
    "apps/docs/content/zh-CN",
    "apps/docs/content/generated",
    "examples",
  ];
  const files = roots.flatMap((root) => collectFiles(join(candidateDir, root)));
  for (const rel of ["packages/react/README.md", "README.md", "README.zh-CN.md"]) {
    const file = join(candidateDir, rel);
    if (existsSync(file)) files.push(file);
  }
  const errors = [];
  for (const file of files) {
    const rel = posix(relative(candidateDir, file));
    if (EXEMPT_LEGACY.has(rel)) continue;
    const content = readFileSync(file, "utf8");
    const seen = new Set();
    for (const finding of findLegacyNamespace(content)) {
      if (seen.has(finding.token)) continue;
      seen.add(finding.token);
      errors.push(
        `${rel}:${finding.line}: legacy namespace API "${finding.token}" — ` +
          (finding.replacement
            ? `use flat named export "${finding.replacement}"`
            : "use a flat named export (root Name or NamePart)") +
          " instead (DECISIONS D48)",
      );
    }
  }
  return errors;
}

function checkComponentApi(candidateDir) {
  const componentsDir = join(candidateDir, "packages/react/src/components");
  const entryFile = join(candidateDir, "packages/react/src/index.ts");
  const errors = [];
  if (!existsSync(componentsDir)) return [`missing packages/react/src/components in candidate`];
  if (!existsSync(entryFile)) return [`missing packages/react/src/index.ts in candidate`];
  const rootSource = readFileSync(entryFile, "utf8");
  for (const dir of readdirSync(componentsDir).sort()) {
    const base = join(componentsDir, dir);
    if (!statSync(base).isDirectory()) continue;
    const moduleFile = join(base, `${dir}.tsx`);
    const metaFile = join(base, `${dir}.meta.json`);
    const indexFile = join(base, "index.ts");
    if (!existsSync(moduleFile) || !existsSync(metaFile) || !existsSync(indexFile)) {
      errors.push(`${dir}: missing component source, meta or index file`);
      continue;
    }
    let meta;
    try {
      meta = JSON.parse(readFileSync(metaFile, "utf8"));
    } catch (error) {
      errors.push(`${dir}: meta.json is invalid JSON (${error.message})`);
      continue;
    }
    errors.push(
      ...validateComponentApi({
        componentName: dir,
        moduleSource: readFileSync(moduleFile, "utf8"),
        indexSource: readFileSync(indexFile, "utf8"),
        rootSource,
        meta,
      }),
    );
  }
  return errors;
}

function checkTooltipScenario(candidateDir, scenario) {
  const errors = [];
  const dir = join(candidateDir, "packages/react/src/components", scenario.componentName);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    return [`missing packages/react/src/components/${scenario.componentName} directory`];
  }
  for (const file of scenario.files) {
    if (!existsSync(join(dir, file))) {
      errors.push(`missing ${scenario.componentName}/${file}`);
    }
  }
  if (existsSync(join(dir, `${scenario.componentName}.tsx`))) {
    const source = readFileSync(join(dir, `${scenario.componentName}.tsx`), "utf8");
    const parsed = parseExports(source, `${scenario.componentName}.tsx`);
    for (const part of ["Tooltip", ...scenario.expectedParts]) {
      if (!parsed.values.has(part)) {
        errors.push(`${scenario.componentName}.tsx must export flat value "${part}"`);
      }
    }
    if (/Object\.assign\s*\(/.test(source)) {
      errors.push(
        `${scenario.componentName}.tsx must not construct a namespace with Object.assign (D48)`,
      );
    }
  }
  if (existsSync(join(dir, `${scenario.componentName}.meta.json`))) {
    try {
      const meta = JSON.parse(
        readFileSync(join(dir, `${scenario.componentName}.meta.json`), "utf8"),
      );
      const keys = Object.keys(meta?.parts ?? {}).sort();
      const expected = [...scenario.expectedParts].sort();
      if (JSON.stringify(keys) !== JSON.stringify(expected)) {
        errors.push(
          `${scenario.componentName}.meta.json parts must be [${expected.join(", ")}], got [${keys.join(", ")}]`,
        );
      }
    } catch (error) {
      errors.push(`${scenario.componentName}.meta.json is invalid JSON (${error.message})`);
    }
  }
  const entryFile = join(candidateDir, "packages/react/src/index.ts");
  if (
    existsSync(entryFile) &&
    !readFileSync(entryFile, "utf8").includes(`./components/${scenario.componentName}`)
  ) {
    errors.push(`packages/react/src/index.ts must export ./components/${scenario.componentName}`);
  }
  return errors;
}

function checkDialogUsageScenario(candidateDir, scenario) {
  const errors = [];
  const file = join(candidateDir, scenario.targetPath);
  if (!existsSync(file)) return [`missing ${scenario.targetPath}`];
  const source = readFileSync(file, "utf8");
  for (const finding of findLegacyNamespace(source)) {
    errors.push(
      `${scenario.targetPath}:${finding.line}: legacy namespace API "${finding.token}" (DECISIONS D48)`,
    );
  }
  const sf = ts.createSourceFile(
    scenario.targetPath,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  if ((sf.parseDiagnostics ?? []).length > 0) {
    errors.push(`${scenario.targetPath} has TypeScript syntax errors`);
  }
  const imported = new Set();
  const tags = new Set();
  let namespaceOrDefault = false;
  let packageImport = false;
  const visit = (node) => {
    if (ts.isImportDeclaration(node)) {
      const specifier = node.moduleSpecifier;
      if (
        ts.isStringLiteral(specifier) &&
        specifier.text === "@pterosaurscannotfly/bdesign-react"
      ) {
        packageImport = true;
        const bindings = node.importClause;
        if (
          bindings?.name ||
          (bindings?.namedBindings && ts.isNamespaceImport(bindings.namedBindings))
        ) {
          namespaceOrDefault = true;
        }
        if (bindings?.namedBindings && ts.isNamedImports(bindings.namedBindings)) {
          for (const element of bindings.namedBindings.elements) {
            imported.add((element.propertyName ?? element.name).text);
          }
        }
      }
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      tags.add(node.tagName.getText(sf));
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  if (!packageImport) {
    errors.push(
      `${scenario.targetPath} must import named parts from "@pterosaurscannotfly/bdesign-react"`,
    );
  }
  if (namespaceOrDefault) {
    errors.push(
      `${scenario.targetPath} must use flat named imports, not default or namespace imports (D48)`,
    );
  }
  for (const name of scenario.requiredImports) {
    if (!imported.has(name)) {
      errors.push(`${scenario.targetPath} must import "${name}" as a flat named import`);
    }
  }
  for (const tag of scenario.requiredTags) {
    if (!tags.has(tag)) {
      errors.push(`${scenario.targetPath} must render <${tag}>`);
    }
  }
  return errors;
}

function runCandidateGates(candidateDir) {
  const gateFile = join(candidateDir, "packages/react/scripts/check-components.mjs");
  const hasNodeModules = existsSync(join(candidateDir, "node_modules"));
  if (!existsSync(gateFile) || !hasNodeModules) {
    return {
      name: "candidate-gates",
      passed: true,
      skipped: true,
      detail:
        "candidate is not a full workspace checkout with node_modules; direct API-shape assertions only",
    };
  }
  const gate = spawnSync(process.execPath, ["packages/react/scripts/check-components.mjs"], {
    cwd: candidateDir,
    encoding: "utf8",
  });
  if (gate.status !== 0) {
    return {
      name: "candidate-gates",
      passed: false,
      detail: `candidate check-components failed:\n${(gate.stderr || gate.stdout || "").trim()}`,
    };
  }
  const check = spawnSync(
    "pnpm",
    ["--filter", "@pterosaurscannotfly/bdesign-react", "run", "check"],
    { cwd: candidateDir, encoding: "utf8" },
  );
  if (check.status !== 0) {
    return {
      name: "candidate-gates",
      passed: false,
      detail: `candidate react check failed:\n${(check.stderr || check.stdout || "").trim()}`,
    };
  }
  return {
    name: "candidate-gates",
    passed: true,
    skipped: false,
    detail: "candidate check-components and @pterosaurscannotfly/bdesign-react check passed",
  };
}

/**
 * Grade one candidate worktree for a scenario.
 *
 * @param {{ candidateDir: string, scenarioId: string, runGates?: boolean }} input
 */
export function gradeCandidate({ candidateDir, scenarioId, runGates = true }) {
  const scenario = SCENARIOS[scenarioId];
  if (!scenario) {
    throw new Error(`unknown scenario "${scenarioId}" (available: ${listScenarios().join(", ")})`);
  }
  const resolved = resolve(candidateDir);
  const checks = [];

  const componentErrors = checkComponentApi(resolved);
  checks.push({
    name: "api-shape:components",
    passed: componentErrors.length === 0,
    detail:
      componentErrors.length === 0
        ? "flat exports, meta.parts and root barrel match for every component"
        : componentErrors.join("\n"),
  });

  const legacyErrors = scanLegacy(resolved);
  checks.push({
    name: "api-shape:legacy-scan",
    passed: legacyErrors.length === 0,
    detail:
      legacyErrors.length === 0
        ? "no legacy namespace syntax in active candidate files"
        : legacyErrors.join("\n"),
  });

  const scenarioErrors =
    scenarioId === "add-multi-part-component"
      ? checkTooltipScenario(resolved, scenario)
      : checkDialogUsageScenario(resolved, scenario);
  checks.push({
    name: `scenario:${scenarioId}`,
    passed: scenarioErrors.length === 0,
    detail:
      scenarioErrors.length === 0
        ? `scenario ${scenarioId} assertions passed`
        : scenarioErrors.join("\n"),
  });

  if (runGates) checks.push(runCandidateGates(resolved));

  return {
    candidateDir: resolved,
    scenarioId,
    passed: checks.every((check) => check.passed),
    checks,
  };
}
