#!/usr/bin/env node
/**
 * Design-norm gate for the rules that components, docs chrome and AI demos must
 * obey but that metadata alone cannot prove:
 *
 *   - `Button` and `IconButton` own their shape. Callers never pass `rounded-*`
 *     overrides on them (DESIGN.md Shapes: controls use `full`).
 *   - Raw `<button>` elements in library or docs source use no radius other than
 *     `rounded-full`, unless they are clickable surface tiles explicitly marked
 *     `data-shape="surface"` (for example swatch tiles).
 *   - AI Pattern demos never use `typewriter`/`caret` streaming variants and
 *     always pass `caret={false}` when `Markdown`/`StreamingText` stream. Reasoning
 *     passes `streaming={false}`; Terminal never passes a truthy `streaming`.
 *
 * Reads the repo; fails with file:line and the DESIGN.md rule to follow.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const SKIP_DIRS = new Set([".next", "node_modules", "out", "dist", "coverage", "test-results"]);
const SCAN_ROOTS = ["packages/react/src", "apps/docs/app", "apps/docs/components"];
const PATTERN_DEMO = /^apps\/docs\/components\/pattern-demos\/ai-.*\.demo(?:\.en)?\.tsx$/;

const asPosix = (file) => file.split(sep).join("/");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (path.endsWith(".tsx") && !path.endsWith(".test.tsx")) out.push(path);
  }
  return out;
}

function collectStringLiterals(node, out) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    out.push(node.text);
    return;
  }
  if (ts.isTemplateExpression(node)) {
    out.push(node.head.text);
    for (const span of node.templateSpans) out.push(span.literal.text);
    return;
  }
  ts.forEachChild(node, (child) => collectStringLiterals(child, out));
}

function attribute(element, name) {
  for (const prop of element.attributes.properties) {
    if (!ts.isJsxAttribute(prop)) continue;
    if (prop.name.getText() === name) return prop;
  }
  return null;
}

function explicitFalse(attr) {
  if (!attr || !attr.initializer || !ts.isJsxExpression(attr.initializer)) return false;
  return attr.initializer.expression?.kind === ts.SyntaxKind.FalseKeyword;
}

function stringAttribute(element, name) {
  const attr = attribute(element, name);
  if (!attr?.initializer) return null;
  if (ts.isStringLiteral(attr.initializer)) return attr.initializer.text;
  if (ts.isJsxExpression(attr.initializer) && attr.initializer.expression) {
    const value = attr.initializer.expression;
    if (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value)) return value.text;
  }
  return null;
}

function classNames(element) {
  const attr = attribute(element, "className");
  if (!attr?.initializer) return [];
  const parts = [];
  if (
    ts.isStringLiteral(attr.initializer) ||
    ts.isNoSubstitutionTemplateLiteral(attr.initializer)
  ) {
    parts.push(attr.initializer.text);
  } else if (ts.isJsxExpression(attr.initializer) && attr.initializer.expression) {
    collectStringLiterals(attr.initializer.expression, parts);
  }
  return parts.join(" ").split(/\s+/).filter(Boolean);
}

function radiusBase(token) {
  let value = token;
  const variant = value.lastIndexOf(":");
  if (variant >= 0) value = value.slice(variant + 1);
  value = value.replace(/^!/, "");
  return /^rounded(?:$|-)/.test(value) ? value : null;
}

/**
 * Scans one TSX source and returns design-norm violations. Exported for tests.
 * @param {string} file repo-relative POSIX path
 * @param {string} source file text
 */
export function scanSource(file, source) {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const errors = [];
  const report = (node, message) => {
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    errors.push({ file, line: line + 1, message });
  };
  const isPatternDemo = PATTERN_DEMO.test(file);

  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(sf);
      const radii = classNames(node).map(radiusBase).filter(Boolean);

      if (tag === "Button" || tag === "IconButton") {
        for (const radius of radii) {
          report(
            node,
            `${tag} cannot override control shape with "${radius}" — DESIGN.md Shapes: controls own full radius; remove rounded-* and use the component default`,
          );
        }
      } else if (tag === "button" && stringAttribute(node, "data-shape") !== "surface") {
        for (const radius of radii) {
          if (radius !== "rounded-full") {
            report(
              node,
              `raw <button> uses "${radius}" — DESIGN.md Shapes: action buttons use full radius; use Button/IconButton or rounded-full, or mark a clickable surface tile data-shape="surface"`,
            );
          }
        }
      }

      if (isPatternDemo) {
        if (tag === "StreamingText") {
          const variant = stringAttribute(node, "variant");
          if (variant === "typewriter" || variant === "caret") {
            report(
              node,
              `AI Pattern demo uses StreamingText variant="${variant}" — patterns never use typewriter or caret presentation`,
            );
          }
        }
        if (
          (tag === "Markdown" || tag === "StreamingText") &&
          attribute(node, "streaming") &&
          !explicitFalse(attribute(node, "streaming")) &&
          !explicitFalse(attribute(node, "caret"))
        ) {
          report(
            node,
            `AI Pattern demo streams ${tag} without caret={false} — patterns keep blur-in but never render a trailing caret`,
          );
        }
        if (tag === "Reasoning" && !explicitFalse(attribute(node, "streaming"))) {
          report(
            node,
            `AI Pattern demo uses Reasoning without streaming={false} — patterns never render a streaming caret`,
          );
        }
        if (
          tag === "Terminal" &&
          attribute(node, "streaming") &&
          !explicitFalse(attribute(node, "streaming"))
        ) {
          report(
            node,
            `AI Pattern demo streams Terminal output with a caret — remove streaming or pass streaming={false}`,
          );
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return errors;
}

export function scanRepo(root = ROOT) {
  const files = SCAN_ROOTS.flatMap((rel) =>
    walk(join(root, rel)).map((abs) => ({
      abs,
      rel: asPosix(relative(root, abs)),
    })),
  ).filter(({ rel }) => extname(rel) === ".tsx");
  return {
    scanned: files.length,
    errors: files.flatMap(({ abs, rel }) => scanSource(rel, readFileSync(abs, "utf8"))),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { scanned, errors } = scanRepo();
  if (errors.length > 0) {
    console.error(`Design norm check failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`  - ${error.file}:${error.line}: ${error.message}`);
    process.exit(1);
  }
  console.log(
    `design norms passed: ${scanned} TSX files scanned (Button/IconButton shape ownership, raw button radius, AI Pattern carets/typewriter)`,
  );
}
