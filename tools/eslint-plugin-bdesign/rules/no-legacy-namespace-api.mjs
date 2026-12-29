import { COMPONENT_NAMES, LEGACY_FLAT_ALIASES, LEGACY_MEMBER_MAP } from "../lib/api-shape.mjs";

const COMPONENT_SET = new Set(COMPONENT_NAMES);

function isComponentImplementation(filename) {
  const norm = filename.replace(/\\/g, "/");
  return (
    /(?:^|\/)packages\/react\/src\/components\/[^/]+\/[^/]+\.tsx$/.test(norm) &&
    !/\.(?:demo|test)\.tsx$/.test(norm)
  );
}

function isBdesignComponentImport(source, imported) {
  if (!source) return false;
  if (
    source === "@pterosaurscannotfly/bdesign-react" ||
    source.startsWith("@pterosaurscannotfly/bdesign-react/") ||
    source === "@bdesign-react" ||
    source.startsWith("@bdesign-react/")
  ) {
    return true;
  }
  if (!source.startsWith(".")) return false;
  const base = source
    .replace(/\.(?:tsx?|jsx?)$/, "")
    .split("/")
    .pop();
  return base === imported;
}

function isObjectAssign(node) {
  return (
    node.type === "CallExpression" &&
    node.callee?.type === "MemberExpression" &&
    !node.callee.computed &&
    node.callee.object?.type === "Identifier" &&
    node.callee.object.name === "Object" &&
    node.callee.property?.type === "Identifier" &&
    node.callee.property.name === "assign"
  );
}

/** Reject legacy component namespace syntax and namespace construction (DECISIONS D48). */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject removed component namespace members, legacy *Root aliases and Object.assign/object-literal component namespaces (DECISIONS D48).",
    },
    schema: [],
    messages: {
      legacyMember:
        'bdesign/no-legacy-namespace-api: "{{legacy}}" is a removed namespace member (DECISIONS D48) — import and use the flat named export "{{replacement}}" instead.',
      legacyMemberUnknown:
        'bdesign/no-legacy-namespace-api: dotted component member "{{legacy}}" is forbidden (DECISIONS D48) — use the flat named export "{{replacement}}" instead.',
      legacyName:
        'bdesign/no-legacy-namespace-api: "{{legacy}}" was removed (DECISIONS D48) — use "{{replacement}}" as a flat named export instead.',
      namespaceConstruction:
        "bdesign/no-legacy-namespace-api: Object.assign namespace construction is forbidden (DECISIONS D48) — export each part as a flat named export (root is the bare Name, parts are NamePart).",
      namespaceObject:
        "bdesign/no-legacy-namespace-api: an exported object-literal namespace is forbidden (DECISIONS D48) — export each part as a flat named export instead.",
    },
  },
  create(context) {
    const filename = context.filename ?? context.getFilename?.() ?? "";
    const componentFile = isComponentImplementation(filename);
    const reportedAliasRanges = new Set();
    const importedAliases = new Map();

    const reportAlias = (node, name) => {
      const range = node.range ?? [node.start, node.end];
      const key = `${range[0]}:${range[1]}`;
      if (reportedAliasRanges.has(key)) return;
      reportedAliasRanges.add(key);
      context.report({
        node,
        messageId: "legacyName",
        data: { legacy: name, replacement: LEGACY_FLAT_ALIASES[name] },
      });
    };

    const reportMember = (node, objectName, propertyName) => {
      const legacy = `${objectName}.${propertyName}`;
      if (Object.hasOwn(LEGACY_MEMBER_MAP, legacy)) {
        context.report({
          node,
          messageId: "legacyMember",
          data: { legacy, replacement: LEGACY_MEMBER_MAP[legacy] },
        });
        return true;
      }
      if (/^[A-Z]/.test(propertyName) || propertyName === "useToast") {
        context.report({
          node,
          messageId: "legacyMemberUnknown",
          data: { legacy, replacement: `${objectName}${propertyName}` },
        });
        return true;
      }
      return false;
    };

    const componentFor = (name) => {
      if (COMPONENT_SET.has(name)) return name;
      return importedAliases.get(name);
    };

    return {
      ImportDeclaration(node) {
        const source = typeof node.source?.value === "string" ? node.source.value : "";
        for (const specifier of node.specifiers ?? []) {
          if (specifier.type !== "ImportSpecifier") continue;
          const imported = specifier.imported?.name ?? specifier.imported?.value;
          const local = specifier.local?.name;
          if (!local || !COMPONENT_SET.has(imported) || local === imported) continue;
          if (!isBdesignComponentImport(source, imported)) continue;
          importedAliases.set(local, imported);
        }
      },
      MemberExpression(node) {
        if (node.computed) return;
        if (node.object?.type !== "Identifier" || node.property?.type !== "Identifier") return;
        const component = componentFor(node.object.name);
        if (!component) return;
        reportMember(node, component, node.property.name);
      },
      JSXMemberExpression(node) {
        if (node.object?.type !== "JSXIdentifier") return;
        const component = componentFor(node.object.name);
        if (!component) return;
        reportMember(node, component, node.property.name);
      },
      Identifier(node) {
        if (Object.hasOwn(LEGACY_FLAT_ALIASES, node.name)) reportAlias(node, node.name);
      },
      JSXIdentifier(node) {
        if (Object.hasOwn(LEGACY_FLAT_ALIASES, node.name)) reportAlias(node, node.name);
      },
      CallExpression(node) {
        if (!componentFile || !isObjectAssign(node)) return;
        const declarator = node.parent;
        if (declarator?.type !== "VariableDeclarator" || declarator.init !== node) return;
        const declaration = declarator.parent;
        if (declaration?.type !== "VariableDeclaration") return;
        if (declaration.parent?.type !== "ExportNamedDeclaration") return;
        context.report({ node, messageId: "namespaceConstruction" });
      },
      ExportNamedDeclaration(node) {
        if (!componentFile || node.declaration?.type !== "VariableDeclaration") return;
        for (const declaration of node.declaration.declarations ?? []) {
          if (declaration.init?.type === "ObjectExpression") {
            context.report({ node: declaration.init, messageId: "namespaceObject" });
          }
        }
      },
    };
  },
};
