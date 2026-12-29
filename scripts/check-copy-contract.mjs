#!/usr/bin/env node
/**
 * Copy-contract gate for docs chrome and React components.
 *
 * Reads TS/TSX source under `packages/react/src` and `apps/docs/{app,components,lib}`
 * (generated registry/map data excluded) and fails when:
 *   - `navigator.clipboard` is accessed outside `packages/react/src/lib/copy-button.tsx`
 *     — use `copyText` / `CopyButton` from the shared core instead;
 *   - a deprecated copy `execCommand` call appears outside the shared core;
 *   - JSX emits `data-copy-size` outside the shared core
 *     — render the shared `CopyButton` (`compact` or `button` size) instead of
 *     hand-building copy markup;
 *   - JSX emits `data-copy-state` outside the shared core
 *     — the shared `CopyButton` owns the state hook and attributes.
 *
 * The contract is recorded in DECISIONS D47 and D51; behavioral checks live in
 * `apps/docs/e2e/copy-consistency.spec.ts`. Every failure prints the shared file
 * to use so the repair is mechanical.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const SHARED_CORE = "packages/react/src/lib/copy-button.tsx";
const SKIP_DIRS = new Set([".next", "node_modules", "out", "dist", "coverage", "test-results"]);
const SCAN_ROOTS = ["packages/react/src", "apps/docs/app", "apps/docs/components", "apps/docs/lib"];
const GENERATED_DOCS_LIB = new Set([
  "apps/docs/lib/registry.ts",
  "apps/docs/lib/demo-map.ts",
  "apps/docs/lib/demo-map.en.ts",
  "apps/docs/lib/pattern-registry.ts",
  "apps/docs/lib/pattern-demo-map.ts",
]);

const asPosix = (file) => file.split(sep).join("/");

function walk(dir, out = []) {
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of names) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(ts|tsx)$/.test(path) && !/\.(test|spec)\.(ts|tsx)$/.test(path)) out.push(path);
  }
  return out;
}

function isNavigatorClipboard(node) {
  if (ts.isPropertyAccessExpression(node)) {
    return (
      ts.isIdentifier(node.expression) &&
      node.expression.text === "navigator" &&
      node.name.text === "clipboard"
    );
  }
  if (ts.isElementAccessExpression(node)) {
    const argument = node.argumentExpression;
    return (
      ts.isIdentifier(node.expression) &&
      node.expression.text === "navigator" &&
      argument &&
      ts.isStringLiteral(argument) &&
      argument.text === "clipboard"
    );
  }
  return false;
}

function copyExecCommand(node) {
  if (!ts.isCallExpression(node)) return false;
  const callee = node.expression;
  if (!ts.isPropertyAccessExpression(callee) || callee.name.text !== "execCommand") return false;
  const argument = node.arguments[0];
  return Boolean(argument && ts.isStringLiteral(argument) && /copy/i.test(argument.text));
}

function jsxAttribute(node, name) {
  for (const property of node.attributes.properties) {
    if (ts.isJsxAttribute(property) && property.name.getText() === name) return property;
  }
  return null;
}

/**
 * Scans one TS/TSX source and returns copy-contract violations.
 * @param {string} file repo-relative POSIX path
 * @param {string} source file text
 */
export function scanSource(file, source) {
  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const errors = [];
  const isCore = file === SHARED_CORE;
  const report = (node, message) => {
    const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
    errors.push({ file, line: line + 1, message });
  };

  const visit = (node) => {
    if (isNavigatorClipboard(node)) {
      if (!isCore) {
        report(
          node,
          `uses navigator.clipboard outside the shared copy core — use copyText/CopyButton from ${SHARED_CORE} (DECISIONS D47)`,
        );
      }
    }
    if (copyExecCommand(node) && !isCore) {
      report(
        node,
        `uses deprecated copy execCommand outside the shared copy core — use copyText/CopyButton from ${SHARED_CORE} (DECISIONS D47)`,
      );
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const size = jsxAttribute(node, "data-copy-size");
      if (!isCore && size) {
        report(
          size,
          `emits data-copy-size outside the shared copy core — render CopyButton from ${SHARED_CORE} with size="compact" or size="button" (DECISIONS D47, D51)`,
        );
      }
      const state = jsxAttribute(node, "data-copy-state");
      if (!isCore && state) {
        report(
          state,
          `emits data-copy-state outside the shared copy core — render CopyButton from ${SHARED_CORE} (DECISIONS D47, D51)`,
        );
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return errors;
}

export function scanRepo(root = ROOT) {
  const files = SCAN_ROOTS.flatMap((rel) =>
    walk(join(root, rel)).map((abs) => ({ abs, rel: asPosix(relative(root, abs)) })),
  ).filter(
    ({ rel }) => !GENERATED_DOCS_LIB.has(rel) && !/\/(?:content\/generated)\//.test(`/${rel}`),
  );
  return {
    scanned: files.length,
    errors: files.flatMap(({ abs, rel }) => scanSource(rel, readFileSync(abs, "utf8"))),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { scanned, errors } = scanRepo();
  if (errors.length > 0) {
    console.error(`Copy contract check failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`  - ${error.file}:${error.line}: ${error.message}`);
    process.exit(1);
  }
  console.log(
    `copy contract passed: ${scanned} TS/TSX files scanned (one clipboard writer, one copy action implementation)`,
  );
}
