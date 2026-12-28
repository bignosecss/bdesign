/**
 * TypeScript JSX helpers shared by the design-norm ESLint rules. The rules
 * parse the file with the TypeScript compiler so class expressions nested in
 * `cn(...)`/conditionals keep the exact semantics of the previous gate.
 */
import ts from "typescript";

/** Parse TSX source for JSX element inspection. */
export function parseTsx(file, source) {
  return ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}

export function collectStringLiterals(node, out) {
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

export function attribute(element, name) {
  for (const prop of element.attributes.properties) {
    if (!ts.isJsxAttribute(prop)) continue;
    if (prop.name.getText() === name) return prop;
  }
  return null;
}

export function explicitFalse(attr) {
  if (!attr || !attr.initializer || !ts.isJsxExpression(attr.initializer)) return false;
  return attr.initializer.expression?.kind === ts.SyntaxKind.FalseKeyword;
}

export function stringAttribute(element, name) {
  const attr = attribute(element, name);
  if (!attr?.initializer) return null;
  if (ts.isStringLiteral(attr.initializer)) return attr.initializer.text;
  if (ts.isJsxExpression(attr.initializer) && attr.initializer.expression) {
    const value = attr.initializer.expression;
    if (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value)) return value.text;
  }
  return null;
}

export function classNames(element) {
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

export function radiusBase(token) {
  let value = token;
  const variant = value.lastIndexOf(":");
  if (variant >= 0) value = value.slice(variant + 1);
  value = value.replace(/^!/, "");
  return /^rounded(?:$|-)/.test(value) ? value : null;
}

/** ESLint location for a TypeScript node in the same source text. */
export function tsNodeLoc(sf, node, sourceCode) {
  const start = node.getStart(sf);
  const end = node.getEnd();
  return {
    start: sourceCode.getLocFromIndex(start),
    end: sourceCode.getLocFromIndex(end),
  };
}
