/**
 * TypeScript-AST component API shape analysis for the flat export contract (DECISIONS D48).
 *
 * Pure functions over source strings so the contract gate, its negative fixture tests and
 * the agent eval grader share one implementation.
 */
import ts from "typescript";
import {
  LEGACY_FLAT_ALIASES,
  isAllowedTypeExport,
  isAllowedValueExport,
  isLegacyExportName,
  isPartExportName,
  rootExportName,
} from "../../../tools/eslint-plugin-bdesign/lib/api-shape.mjs";

function initializerKind(node) {
  if (!node) return "other";
  if (ts.isObjectLiteralExpression(node)) return "object";
  if (
    ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    ts.isIdentifier(node.expression.expression) &&
    node.expression.expression.text === "Object" &&
    node.expression.name.text === "assign"
  ) {
    return "object-assign";
  }
  return "other";
}

function hasModifier(node, kind) {
  if (!ts.canHaveModifiers(node)) return false;
  return (ts.getModifiers(node) ?? []).some((modifier) => modifier.kind === kind);
}

function hasExportModifier(node) {
  return hasModifier(node, ts.SyntaxKind.ExportKeyword);
}

/**
 * Parse the top-level export surface of a TS/TSX module.
 *
 * @param {string} source
 * @param {string} fileName
 */
export function parseExports(source, fileName) {
  const scriptKind = fileName.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, scriptKind);
  const values = new Map();
  const types = new Map();
  const problems = [];
  const starSources = [];
  const locals = new Map();
  const lineOf = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
  const namespaceMessage = (name, kind) =>
    `exported ${kind === "object" ? "object literal" : "Object.assign"} namespace "${name}" — export flat named parts instead (DECISIONS D48)`;

  for (const statement of sf.statements) {
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (!ts.isIdentifier(declaration.name)) continue;
        const name = declaration.name.text;
        const kind = initializerKind(declaration.initializer);
        if (hasExportModifier(statement)) {
          const line = lineOf(declaration.name);
          values.set(name, { line, kind, localName: name });
          if (kind === "object" || kind === "object-assign") {
            problems.push({ line, message: namespaceMessage(name, kind) });
          }
        } else {
          locals.set(name, { line: lineOf(declaration.name), kind });
        }
      }
    } else if (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) {
      const line = lineOf(statement.name ?? statement);
      if (hasModifier(statement, ts.SyntaxKind.DefaultKeyword)) {
        problems.push({
          line,
          message: "default export is not allowed — use flat named exports (DECISIONS D48)",
        });
      } else if (statement.name && hasExportModifier(statement)) {
        values.set(statement.name.text, {
          line,
          kind: "other",
          localName: statement.name.text,
        });
      }
    } else if (ts.isEnumDeclaration(statement)) {
      if (hasExportModifier(statement)) {
        values.set(statement.name.text, {
          line: lineOf(statement.name),
          kind: "other",
          localName: statement.name.text,
        });
      }
    } else if (ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement)) {
      if (hasExportModifier(statement)) {
        types.set(statement.name.text, {
          line: lineOf(statement.name),
          localName: statement.name.text,
        });
      }
    } else if (ts.isExportDeclaration(statement)) {
      const moduleSource =
        statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)
          ? statement.moduleSpecifier.text
          : undefined;
      if (!statement.exportClause) {
        if (moduleSource) starSources.push(moduleSource);
        else
          problems.push({
            line: lineOf(statement),
            message: "export * without a module source is not allowed (DECISIONS D48)",
          });
        continue;
      }
      if (ts.isNamespaceExport(statement.exportClause)) {
        problems.push({
          line: lineOf(statement),
          message: `export * as ${statement.exportClause.name.text} creates a namespace object — export flat named parts instead (DECISIONS D48)`,
        });
        continue;
      }
      if (ts.isNamedExports(statement.exportClause)) {
        for (const element of statement.exportClause.elements) {
          const exportedName = element.name.text;
          const localName = element.propertyName ? element.propertyName.text : exportedName;
          const line = lineOf(element);
          if (exportedName === "default") {
            problems.push({
              line,
              message: "default export is not allowed — use flat named exports (DECISIONS D48)",
            });
            continue;
          }
          if (localName === "default") {
            problems.push({
              line,
              message:
                "re-exporting a default export is not allowed — export flat named declarations directly (DECISIONS D48)",
            });
            continue;
          }
          if (element.isTypeOnly || statement.isTypeOnly) {
            types.set(exportedName, { line, localName, moduleSource });
            continue;
          }
          const local = moduleSource ? undefined : locals.get(localName);
          const kind = local?.kind ?? "other";
          values.set(exportedName, { line, kind, localName, moduleSource });
          if (!moduleSource && (kind === "object" || kind === "object-assign")) {
            problems.push({ line, message: namespaceMessage(exportedName, kind) });
          }
        }
      }
    } else if (ts.isExportAssignment(statement)) {
      problems.push({
        line: lineOf(statement),
        message: "default export is not allowed — use flat named exports (DECISIONS D48)",
      });
    }
  }

  return { values, types, problems, starSources };
}

/**
 * Validate one component's module, index, meta.parts and root barrel against the
 * flat export contract.
 *
 * @param {{ componentName: string, moduleSource: string, indexSource: string, rootSource: string, meta: unknown }} input
 * @returns {string[]} errors
 */
export function validateComponentApi({
  componentName,
  moduleSource,
  indexSource,
  rootSource,
  meta,
}) {
  const errors = [];
  const modulePath = `packages/react/src/components/${componentName}/${componentName}.tsx`;
  const indexPath = `packages/react/src/components/${componentName}/index.ts`;
  const mod = parseExports(moduleSource, modulePath);
  const idx = parseExports(indexSource, indexPath);

  for (const problem of mod.problems) {
    errors.push(`${modulePath}:${problem.line}: ${problem.message}`);
  }
  if (mod.starSources.length > 0) {
    errors.push(
      `${modulePath}: component module must use explicit flat named exports, not export * (DECISIONS D48)`,
    );
  }
  const rootName = rootExportName(componentName);
  if (!mod.values.has(rootName)) {
    errors.push(`${modulePath}: missing flat root export "${rootName}" (DECISIONS D48)`);
  }
  for (const name of mod.values.keys()) {
    if (!isAllowedValueExport(componentName, name)) {
      errors.push(
        `${modulePath}: exported value "${name}" does not follow the flat naming rule — use "${componentName}" (root), "${componentName}Part", a use* hook or a *variants helper (DECISIONS D48)`,
      );
    }
  }
  for (const name of mod.types.keys()) {
    if (!isAllowedTypeExport(componentName, name)) {
      errors.push(
        `${modulePath}: exported type "${name}" was removed — use the flat part type name (DECISIONS D48)`,
      );
    }
  }

  for (const problem of idx.problems) {
    errors.push(`${indexPath}:${problem.line}: ${problem.message}`);
  }
  const moduleSources = new Set([`./${componentName}`, `./${componentName}.tsx`]);
  for (const source of idx.starSources) {
    if (!moduleSources.has(source)) {
      errors.push(
        `${indexPath}: unexpected export * from "${source}" — the component index re-exports only ./${componentName} (DECISIONS D48)`,
      );
    }
  }
  const starFromModule = idx.starSources.some((source) => moduleSources.has(source));

  const publicValues = new Map(idx.values);
  const publicTypes = new Map(idx.types);
  for (const [name, info] of idx.values) {
    if (!info.moduleSource) {
      if (starFromModule && mod.values.has(name)) continue;
      errors.push(
        `${indexPath}:${info.line}: direct export "${name}" — re-export flat names from ./${componentName} instead (DECISIONS D48)`,
      );
      continue;
    }
    if (!moduleSources.has(info.moduleSource)) {
      errors.push(
        `${indexPath}:${info.line}: re-exports "${name}" from "${info.moduleSource}" — only ./${componentName} is allowed (DECISIONS D48)`,
      );
      continue;
    }
    if (!isAllowedValueExport(componentName, name)) {
      errors.push(
        `${indexPath}:${info.line}: exported value "${name}" does not follow the flat naming rule (DECISIONS D48)`,
      );
    }
    if (!mod.values.has(info.localName)) {
      errors.push(
        `${indexPath}:${info.line}: re-exports "${info.localName}" which ${componentName}.tsx does not export as a value (DECISIONS D48)`,
      );
    }
  }
  for (const [name, info] of idx.types) {
    if (!info.moduleSource) {
      if (starFromModule && mod.types.has(name)) continue;
      errors.push(
        `${indexPath}:${info.line}: direct type export "${name}" — re-export flat types from ./${componentName} instead (DECISIONS D48)`,
      );
      continue;
    }
    if (!moduleSources.has(info.moduleSource)) {
      errors.push(
        `${indexPath}:${info.line}: re-exports type "${name}" from "${info.moduleSource}" — only ./${componentName} is allowed (DECISIONS D48)`,
      );
      continue;
    }
    if (!isAllowedTypeExport(componentName, name)) {
      errors.push(
        `${indexPath}:${info.line}: exported type "${name}" was removed — use the flat part type name (DECISIONS D48)`,
      );
    }
    if (!mod.types.has(info.localName)) {
      errors.push(
        `${indexPath}:${info.line}: re-exports type "${info.localName}" which ${componentName}.tsx does not export as a type (DECISIONS D48)`,
      );
    }
  }
  if (starFromModule) {
    for (const [name, info] of mod.values) {
      if (!publicValues.has(name)) publicValues.set(name, info);
    }
    for (const [name, info] of mod.types) {
      if (!publicTypes.has(name)) publicTypes.set(name, info);
    }
  }
  if (!publicValues.has(rootName)) {
    errors.push(
      `${indexPath}: root export "${rootName}" is missing from the component index (DECISIONS D48)`,
    );
  }

  const metaParts =
    meta &&
    typeof meta === "object" &&
    !Array.isArray(meta) &&
    meta.parts &&
    typeof meta.parts === "object" &&
    !Array.isArray(meta.parts)
      ? meta.parts
      : null;
  const metaKeys = metaParts ? Object.keys(metaParts) : [];
  for (const key of metaKeys) {
    if (key.includes(".") || isLegacyExportName(key) || Object.hasOwn(LEGACY_FLAT_ALIASES, key)) {
      errors.push(
        `${componentName}.meta.json: meta.parts key "${key}" is legacy namespace/alias syntax — use the flat export name (DECISIONS D48)`,
      );
    }
  }

  const partNames = [...publicValues.keys()]
    .filter((name) => isPartExportName(componentName, name))
    .sort();
  if (partNames.length > 0) {
    if (!metaParts) {
      errors.push(
        `${componentName}.meta.json: meta.parts is required and must list every flat public part export: ${partNames.join(", ")} (DECISIONS D48)`,
      );
    } else {
      for (const part of partNames) {
        if (!Object.hasOwn(metaParts, part)) {
          errors.push(
            `${componentName}.meta.json: exported flat part "${part}" is missing from meta.parts (DECISIONS D48)`,
          );
        }
      }
      for (const key of metaKeys) {
        if (key.includes(".") || isLegacyExportName(key)) continue;
        if (!partNames.includes(key)) {
          errors.push(
            `${componentName}.meta.json: meta.parts declares "${key}" but no flat public export with that name exists (DECISIONS D48)`,
          );
        }
      }
    }
  } else if (metaParts) {
    for (const key of metaKeys) {
      if (key.includes(".") || isLegacyExportName(key) || /[A-Z]/.test(key)) {
        errors.push(
          `${componentName}.meta.json: meta.parts key "${key}" is not a flat public part export of ${componentName} (DECISIONS D48)`,
        );
      }
    }
  }

  const root = parseExports(rootSource, "packages/react/src/index.ts");
  for (const problem of root.problems) {
    errors.push(`packages/react/src/index.ts:${problem.line}: ${problem.message}`);
  }
  const rootStar = root.starSources.some(
    (source) =>
      source === `./components/${componentName}` ||
      source === `./components/${componentName}/index`,
  );
  const rootExplicit = new Set();
  for (const [name, info] of root.values) {
    if (
      info.moduleSource === `./components/${componentName}` ||
      info.moduleSource === `./components/${componentName}/index`
    ) {
      rootExplicit.add(name);
    }
  }
  const rootHas = (name) => rootStar || rootExplicit.has(name);
  if (!rootHas(rootName)) {
    errors.push(
      `packages/react/src/index.ts: root "${rootName}" is not reachable from the package root — export it from ./components/${componentName} (DECISIONS D48)`,
    );
  }
  for (const part of partNames) {
    if (!rootHas(part)) {
      errors.push(
        `packages/react/src/index.ts: part "${part}" is not reachable from the package root — export it from ./components/${componentName} (DECISIONS D48)`,
      );
    }
  }
  for (const key of metaKeys) {
    if (!partNames.includes(key)) continue;
    if (!rootHas(key)) {
      errors.push(
        `packages/react/src/index.ts: declared part "${key}" is not reachable from the package root (DECISIONS D48)`,
      );
    }
  }

  return errors;
}
