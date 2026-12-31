#!/usr/bin/env node
/**
 * Generate the shadcn-compatible registry under apps/docs/public/r and validate it.
 *
 * The generated catalog and item JSON files are build artifacts. `--check` performs the complete
 * in-memory validation without touching public/r. UI item descriptions and English
 * whenNotToUse copy come from content/en/components.json (`registryDescription` and
 * `whenNotToUse`); registry:ui items carry `categories` and a `meta` contract (since,
 * status, defaults, role sets, whenNotToUse, links.docs) instead of a top-level docs URL.
 * Fails when a component has no English overlay, its registryDescription is empty or
 * exceeds 80 characters, or an item's title, description, categories, meta or docs link
 * drifts from meta.json and the overlay.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import postcss from "postcss";
import { registryItemSchema, registrySchema } from "shadcn/schema";
import ts from "typescript";
import { findLegacyNamespace } from "../../../tools/eslint-plugin-bdesign/lib/api-shape.mjs";
import { slugify } from "./lib/slugify.mjs";

export { slugify };

export const REGISTRY_SCHEMA_URL = "https://ui.shadcn.com/schema/registry.json";
export const ITEM_SCHEMA_URL = "https://ui.shadcn.com/schema/registry-item.json";
export const REGISTRY_NAMESPACE = "@bdesign";
export const TOKENS_PACKAGE = "@pterosaurscannotfly/bdesign";
export const EXPECTED_UI_COUNT = 58;
export const EXPECTED_LIB_COUNT = 7;
export const EXPECTED_STYLE_NAMES = ["base", "chat-styles"];
export const REGISTRY_DESCRIPTION_MAX_LENGTH = 80;

const HERE = dirname(fileURLToPath(import.meta.url));
export const APP_DIR = resolve(HERE, "..");
export const REPO_DIR = resolve(APP_DIR, "../..");
export const REACT_SRC_DIR = resolve(REPO_DIR, "packages/react/src");
export const COMPONENTS_DIR = resolve(REACT_SRC_DIR, "components");
export const LIB_DIR = resolve(REACT_SRC_DIR, "lib");
export const REGISTRY_OUT_DIR = resolve(APP_DIR, "public/r");
const MD_STATE_CSS = resolve(REACT_SRC_DIR, "md-state.css");
const CHAT_CSS = resolve(REACT_SRC_DIR, "chat.css");
const SITE_FILE = resolve(APP_DIR, "lib/site.ts");
const DOCS_REGISTRY_FILE = resolve(APP_DIR, "lib/registry.ts");
const COMPONENTS_EN_FILE = resolve(APP_DIR, "content/en/components.json");
const COMPONENTS_ZH_FILE = resolve(APP_DIR, "content/zh-CN/components.json");
const REACT_PACKAGE_FILE = resolve(REPO_DIR, "packages/react/package.json");
const TOKENS_PACKAGE_FILE = resolve(REPO_DIR, "packages/tokens/package.json");

const EXCLUDED_PACKAGES = new Set(["react", "react-dom"]);
const PACKAGE_NAME_RE = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const ITEM_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REGISTRY_DEPENDENCY_RE = /^@bdesign\/[a-z0-9-]+$/;
const FORBIDDEN_FILE_RE = /(?:\.(?:test|spec|demo)\.|\.meta\.json$|\/index\.tsx?$)/;
const MD_STATE_RE = /\bmd-state\b/;
// Custom properties such as `--bds-chat-blur-delay` share the prefix but are not
// class selectors; only bare `bds-chat-*` class utilities need a chat-styles rule.
const CHAT_SELECTOR_RE = /(?<!-)\bbds-chat-[\w-]+\b/g;
const CHAT_ANIMATE_RE = /\banimate-chat-[\w-]+\b/g;

function sorted(values) {
  return [...new Set(values)].sort();
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

function posixPath(file) {
  return file.split(sep).join("/");
}

export function readSiteUrl(file = SITE_FILE) {
  const source = readFileSync(file, "utf8");
  const match = source.match(/export const siteUrl = "([^"]+)";/);
  if (!match) throw new Error(`could not read siteUrl from ${file}`);
  return match[1].replace(/\/+$/, "");
}

export function readDocsRegistrySlugs(file = DOCS_REGISTRY_FILE) {
  const source = readFileSync(file, "utf8");
  const marker = "export const registry: RegistryEntry[] = ";
  const start = source.indexOf(marker);
  const endMarker = ";\n\nexport const categories";
  const end = source.indexOf(endMarker, start);
  if (start === -1 || end === -1) {
    throw new Error(`could not read component slugs from ${file}`);
  }
  const entries = JSON.parse(source.slice(start + marker.length, end));
  if (!Array.isArray(entries)) throw new Error(`component registry in ${file} is not an array`);
  return entries.map((entry) => entry.slug);
}

export function packageRootForSpecifier(specifier) {
  if (
    typeof specifier !== "string" ||
    specifier.length === 0 ||
    specifier.startsWith(".") ||
    specifier.startsWith("/") ||
    specifier.startsWith("@/")
  ) {
    return null;
  }
  if (specifier.startsWith("@")) {
    const parts = specifier.split("/");
    if (parts.length < 2 || parts[0].length < 2 || parts[1].length === 0) return null;
    return `${parts[0]}/${parts[1]}`;
  }
  return specifier.split("/")[0];
}

function moduleSpecifierNodes(sourceFile) {
  const nodes = [];
  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier && ts.isStringLiteralLike(node.moduleSpecifier)) {
        nodes.push(node.moduleSpecifier);
      }
    } else if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference) &&
      ts.isStringLiteralLike(node.moduleReference.expression)
    ) {
      nodes.push(node.moduleReference.expression);
    } else if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteralLike(node.argument.literal)
    ) {
      nodes.push(node.argument.literal);
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length === 1 &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      nodes.push(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return nodes;
}

function parseSource(source, sourceFile) {
  return ts.createSourceFile(
    sourceFile,
    source,
    ts.ScriptTarget.Latest,
    true,
    extname(sourceFile) === ".tsx" ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
}

export function listModuleSpecifiers(source, sourceFile = "source.tsx") {
  const parsed = parseSource(source, sourceFile);
  return moduleSpecifierNodes(parsed).map((node) => node.text);
}

function mapResolvedSourcePath(relativePath) {
  const normalized = posixPath(relativePath);
  const libMatch = normalized.match(/^lib\/([a-z0-9-]+)\.(?:ts|tsx)$/);
  if (libMatch) {
    const [, name] = libMatch;
    return { canonical: `@/lib/${name}`, itemName: name, relativePath: normalized };
  }
  const componentMatch = normalized.match(/^components\/([^/]+)\/([^/]+)$/);
  if (componentMatch) {
    const [, directory, filename] = componentMatch;
    const fileMatch = filename.match(/^([^/]+)\.(tsx|ts)$/);
    if (fileMatch && (fileMatch[1] === directory || fileMatch[1] === "index")) {
      const itemName = slugify(directory);
      return {
        canonical: `@/components/ui/${itemName}`,
        itemName,
        relativePath: normalized,
      };
    }
  }
  throw new Error(`Unsupported relative import target "${normalized}"`);
}

export function resolveRelativeImport(sourceFile, specifier, options = {}) {
  if (!specifier.startsWith(".")) {
    throw new Error(`Expected a relative import, received "${specifier}"`);
  }
  const sourceRoot = options.sourceRoot ?? REACT_SRC_DIR;
  const sourceAbs = resolve(sourceFile);
  const sourceRel = posixPath(relative(sourceRoot, sourceAbs));
  if (sourceRel.startsWith("../") || sourceRel === "..") {
    throw new Error(`Source file ${sourceFile} is outside ${sourceRoot}`);
  }
  const base = resolve(dirname(sourceAbs), specifier);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    join(base, "index.ts"),
    join(base, "index.tsx"),
  ];
  const resolvedFile = candidates.find((candidate) => {
    if (!existsSync(candidate)) return false;
    return statSync(candidate).isFile();
  });
  if (!resolvedFile) {
    throw new Error(`Cannot resolve relative import "${specifier}" from ${sourceRel}`);
  }
  try {
    return {
      ...mapResolvedSourcePath(relative(sourceRoot, resolvedFile)),
      resolvedFile,
    };
  } catch (error) {
    throw new Error(
      `Unsupported relative import "${specifier}" from ${sourceRel}: ${error.message}`,
    );
  }
}

function mapCanonicalAlias(specifier, sourceFile) {
  const libMatch = specifier.match(/^@\/lib\/([a-z0-9-]+)$/);
  if (libMatch) return { canonical: specifier, itemName: libMatch[1] };
  const uiMatch = specifier.match(/^@\/components\/ui\/([a-z0-9-]+)$/);
  if (uiMatch) return { canonical: specifier, itemName: uiMatch[1] };
  throw new Error(`Unsupported internal alias import "${specifier}" in ${sourceFile}`);
}

export function canonicalizeImports(source, sourceFile, options = {}) {
  const parsed = parseSource(source, sourceFile);
  const specifierNodes = moduleSpecifierNodes(parsed);
  const replacements = [];
  const relativeImports = [];
  const localDependencies = new Set();
  const dependencies = new Set();

  for (const node of specifierNodes) {
    const specifier = node.text;
    if (specifier.startsWith(".")) {
      const resolved = resolveRelativeImport(sourceFile, specifier, options);
      relativeImports.push({ specifier, ...resolved });
      localDependencies.add(resolved.itemName);
      replacements.push({
        start: node.getStart(parsed),
        end: node.getEnd(),
        value: JSON.stringify(resolved.canonical),
      });
    } else if (specifier.startsWith("@/")) {
      const alias = mapCanonicalAlias(specifier, sourceFile);
      localDependencies.add(alias.itemName);
    } else {
      const root = packageRootForSpecifier(specifier);
      if (root && !EXCLUDED_PACKAGES.has(root)) dependencies.add(root);
    }
  }

  let content = source;
  for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
    content =
      content.slice(0, replacement.start) + replacement.value + content.slice(replacement.end);
  }

  return {
    content,
    relativeImports,
    localDependencies: sorted(localDependencies),
    dependencies: sorted(dependencies),
  };
}

export function maskModuleSpecifiers(source, sourceFile = "source.tsx") {
  const parsed = parseSource(source, sourceFile);
  const replacements = moduleSpecifierNodes(parsed).map((node) => ({
    start: node.getStart(parsed),
    end: node.getEnd(),
    value: '"__MODULE_SPECIFIER__"',
  }));
  let masked = source;
  for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
    masked = masked.slice(0, replacement.start) + replacement.value + masked.slice(replacement.end);
  }
  return masked;
}

export function extractStyleReferences(content) {
  return {
    usesMdState: MD_STATE_RE.test(content),
    chatSelectors: sorted([...content.matchAll(CHAT_SELECTOR_RE)].map((match) => match[0])),
    chatAnimations: sorted([...content.matchAll(CHAT_ANIMATE_RE)].map((match) => match[0])),
  };
}

export function requiresChatStyles(content) {
  const references = extractStyleReferences(content);
  return references.chatSelectors.length > 0 || references.chatAnimations.length > 0;
}

export function deriveRegistryDependencies(itemName, itemType, content, localDependencies = []) {
  const names = new Set(localDependencies);
  if (itemType === "registry:ui") names.add("base");
  if (requiresChatStyles(content)) names.add("chat-styles");
  if (names.has(itemName)) {
    throw new Error(`Item ${itemName} depends on itself`);
  }
  return sorted([...names].map((name) => `${REGISTRY_NAMESPACE}/${name}`));
}

export function topologicalSort(items) {
  const byName = new Map(items.map((item) => [item.name, item]));
  const dependents = new Map(items.map((item) => [item.name, []]));
  const indegree = new Map();

  for (const item of items) {
    const deps = (item.registryDependencies ?? []).map((dep) =>
      dep.slice(REGISTRY_NAMESPACE.length + 1),
    );
    indegree.set(item.name, deps.length);
    for (const dependency of deps) {
      if (!byName.has(dependency)) continue;
      dependents.get(dependency).push(item.name);
    }
  }

  const queue = sorted(
    items.filter((item) => (indegree.get(item.name) ?? 0) === 0).map((item) => item.name),
  );
  const order = [];
  while (queue.length > 0) {
    const name = queue.shift();
    order.push(name);
    const next = (dependents.get(name) ?? []).filter((dependent) => {
      const count = (indegree.get(dependent) ?? 0) - 1;
      indegree.set(dependent, count);
      return count === 0;
    });
    for (const dependent of sorted(next)) {
      queue.push(dependent);
      queue.sort();
    }
  }

  if (order.length !== items.length) {
    const remaining = sorted(
      items.map((item) => item.name).filter((name) => !order.includes(name)),
    );
    throw new Error(`registry dependency cycle involving: ${remaining.join(", ")}`);
  }
  return order;
}

export function normalizeCssWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}

export function normalizeCssSelector(selector) {
  return normalizeCssWhitespace(selector).replace(/\s*,\s*/g, ", ");
}

function cssDeclarationValue(decl) {
  const value = normalizeCssWhitespace(decl.value);
  if (!value) throw new Error(`CSS declaration ${decl.prop} has an empty value`);
  return decl.important ? `${value} !important` : value;
}

function ruleDeclarations(rule) {
  const declarations = {};
  for (const child of rule.nodes ?? []) {
    if (child.type === "comment") continue;
    if (child.type !== "decl") {
      throw new Error(`Unsupported nested CSS node "${child.type}" inside "${rule.selector}"`);
    }
    declarations[child.prop] = cssDeclarationValue(child);
  }
  return declarations;
}

function mergeCssEntries(target, source, location) {
  for (const [key, value] of Object.entries(source)) {
    if (!(key in target)) {
      target[key] = value;
      continue;
    }
    if (isPlainObject(target[key]) && isPlainObject(value)) {
      mergeCssEntries(target[key], value, `${location} > ${key}`);
      continue;
    }
    throw new Error(`Duplicate CSS key "${key}" in ${location}`);
  }
}

function keyframesObject(atRule) {
  const stops = {};
  for (const child of atRule.nodes ?? []) {
    if (child.type === "comment") continue;
    if (child.type !== "rule") {
      throw new Error(`Unsupported node "${child.type}" inside @keyframes ${atRule.params}`);
    }
    const selector = normalizeCssSelector(child.selector);
    mergeCssEntries(stops, { [selector]: ruleDeclarations(child) }, `@keyframes ${atRule.params}`);
  }
  return stops;
}

function containerObject(container, location) {
  const result = {};
  for (const node of container.nodes ?? []) {
    if (node.type === "comment") continue;
    if (node.type === "rule") {
      const selector = normalizeCssSelector(node.selector);
      mergeCssEntries(result, { [selector]: ruleDeclarations(node) }, location);
      continue;
    }
    if (node.type === "atrule") {
      const params = normalizeCssWhitespace(node.params);
      if (node.name === "keyframes") {
        mergeCssEntries(result, { [`@keyframes ${params}`]: keyframesObject(node) }, location);
        continue;
      }
      if (!node.nodes) {
        throw new Error(`Unsupported statement at-rule @${node.name} ${params} in ${location}`);
      }
      const key = `@${node.name}${params ? ` ${params}` : ""}`;
      mergeCssEntries(result, { [key]: containerObject(node, `${location} > ${key}`) }, location);
      continue;
    }
    throw new Error(`Unsupported CSS node "${node.type}" in ${location}`);
  }
  return result;
}

export function convertMdStateCss(cssText) {
  const root = postcss.parse(cssText, { from: undefined });
  return containerObject(root, "md-state.css");
}

export function buildBaseCss(cssText = readFileSync(MD_STATE_CSS, "utf8")) {
  const converted = convertMdStateCss(cssText);
  return {
    [`@import "${TOKENS_PACKAGE}/tailwind.css"`]: {},
    [`@import "${TOKENS_PACKAGE}/styles.css"`]: {},
    ...converted,
  };
}

export function convertChatCss(cssText) {
  const root = postcss.parse(cssText, { from: undefined });
  const theme = {};
  const css = {};

  for (const node of root.nodes ?? []) {
    if (node.type === "comment") continue;
    if (node.type === "atrule" && node.name === "theme") {
      const params = normalizeCssWhitespace(node.params);
      if (params) throw new Error(`Unsupported @theme parameters "${params}" in chat.css`);
      for (const child of node.nodes ?? []) {
        if (child.type === "comment") continue;
        if (child.type === "decl") {
          if (!child.prop.startsWith("--")) {
            throw new Error(`@theme declaration ${child.prop} is not a custom property`);
          }
          const key = child.prop.slice(2);
          if (key in theme) throw new Error(`Duplicate @theme property ${child.prop}`);
          theme[key] = cssDeclarationValue(child);
          continue;
        }
        if (child.type === "atrule" && child.name === "keyframes") {
          const name = normalizeCssWhitespace(child.params);
          mergeCssEntries(css, { [`@keyframes ${name}`]: keyframesObject(child) }, "@theme");
          continue;
        }
        throw new Error(`Unsupported node "${child.type}" inside @theme`);
      }
      continue;
    }
    mergeCssEntries(css, containerObject({ nodes: [node] }, "chat.css"), "chat.css");
  }

  return { theme, css };
}

export function serializeJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

const MEASUREMENT_TOKEN = /\d+(?:\.\d+)?(?:px|rem|ms|%|lh|ch|em|s\b)/g;

function measurementTokens(value) {
  if (typeof value === "string") {
    const normalized = value
      .replace(/(\d)\s*秒/g, "$1s")
      .replace(/(\d)\s*毫秒/g, "$1ms")
      .replace(/(\d)\s*像素/g, "$1px");
    return [...normalized.matchAll(MEASUREMENT_TOKEN)].map((match) => match[0]);
  }
  if (Array.isArray(value)) return value.flatMap(measurementTokens);
  if (value && typeof value === "object") return Object.values(value).flatMap(measurementTokens);
  return [];
}

function validateOverlayParity(slug, meta, overlay, locale) {
  for (const section of ["states", "limits"]) {
    if (!(section in meta)) continue;
    if (!(section in overlay)) {
      throw new Error(
        `Component overlay "${slug}" (${locale}) is missing ${section}; overlays must mirror meta sections`,
      );
    }
    const metaKeys = roleNames(meta[section]).sort();
    const overlayKeys = roleNames(overlay[section]).sort();
    if (metaKeys.join(",") !== overlayKeys.join(",")) {
      throw new Error(
        `Component overlay "${slug}" (${locale}) ${section} keys [${overlayKeys.join(", ")}] must mirror meta keys [${metaKeys.join(", ")}]`,
      );
    }
    const metaMeasurements = new Set(measurementTokens(meta[section]));
    const overlayMeasurements = new Set(measurementTokens(overlay[section]));
    const missing = [...metaMeasurements].filter((token) => !overlayMeasurements.has(token));
    const extra = [...overlayMeasurements].filter((token) => !metaMeasurements.has(token));
    if (missing.length > 0 || extra.length > 0) {
      throw new Error(
        `Component overlay "${slug}" (${locale}) ${section} measurements drifted from meta (missing: ${missing.join(", ") || "none"}; extra: ${extra.join(", ") || "none"})`,
      );
    }
  }
}

function discoverComponents() {
  const directories = readdirSync(COMPONENTS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const overlays = readJson(COMPONENTS_EN_FILE);
  const overlaysZh = readJson(COMPONENTS_ZH_FILE);
  return directories.map((directory) => {
    const componentFile = join(COMPONENTS_DIR, directory, `${directory}.tsx`);
    const metaFile = join(COMPONENTS_DIR, directory, `${directory}.meta.json`);
    const slug = slugify(directory);
    if (!existsSync(componentFile)) throw new Error(`Missing component source: ${componentFile}`);
    if (!existsSync(metaFile)) throw new Error(`Missing component metadata: ${metaFile}`);
    const meta = readJson(metaFile);
    if (typeof meta.name !== "string" || typeof meta.description !== "string") {
      throw new Error(`Component metadata ${metaFile} must define name and description`);
    }
    if (typeof meta.since !== "string" || typeof meta.status !== "string") {
      throw new Error(`Component metadata ${metaFile} must define since and status`);
    }
    const overlay = overlays[slug];
    if (!overlay) {
      throw new Error(`Missing English component overlay for "${slug}" in ${COMPONENTS_EN_FILE}`);
    }
    if (
      typeof overlay.registryDescription !== "string" ||
      overlay.registryDescription.trim().length === 0
    ) {
      throw new Error(`Component overlay "${slug}" must define registryDescription`);
    }
    if ([...overlay.registryDescription].length > REGISTRY_DESCRIPTION_MAX_LENGTH) {
      throw new Error(
        `Component overlay "${slug}" registryDescription exceeds ${REGISTRY_DESCRIPTION_MAX_LENGTH} characters`,
      );
    }
    if (!Array.isArray(overlay.whenNotToUse) || overlay.whenNotToUse.length === 0) {
      throw new Error(`Component overlay "${slug}" must define whenNotToUse`);
    }
    validateOverlayParity(slug, meta, overlay, "en");
    const overlayZh = overlaysZh[slug];
    if (!overlayZh) {
      throw new Error(`Missing Chinese component overlay for "${slug}" in ${COMPONENTS_ZH_FILE}`);
    }
    validateOverlayParity(slug, meta, overlayZh, "zh-CN");
    return { directory, slug, componentFile, meta, overlay };
  });
}

function roleNames(value) {
  return isPlainObject(value) ? Object.keys(value) : [];
}

/** The public contract for a registry:ui item; keys mirror meta.json. */
export function buildUiItemMeta(meta, overlay, slug, siteUrl) {
  const defaults = isPlainObject(meta.defaults) ? meta.defaults : {};
  const variants = roleNames(meta.variants);
  const sizes = roleNames(meta.sizes);
  const tones = roleNames(meta.tones);
  return {
    since: meta.since,
    status: meta.status,
    ...(Object.keys(defaults).length > 0 ? { defaults } : {}),
    ...(variants.length > 0 ? { variants } : {}),
    ...(sizes.length > 0 ? { sizes } : {}),
    ...(tones.length > 0 ? { tones } : {}),
    whenNotToUse: overlay.whenNotToUse,
    links: { docs: `${siteUrl}/docs/components/${slug}/` },
  };
}

function discoverLib() {
  return readdirSync(LIB_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(ts|tsx)$/.test(entry.name))
    .map((entry) => entry.name)
    .filter((name) => !/\.(test|spec|demo)\./.test(name))
    .sort()
    .map((file) => {
      const extension = extname(file).slice(1);
      const name = file.slice(0, -extension.length - 1);
      return { name, file, extension, sourceFile: join(LIB_DIR, file) };
    });
}

function optionalList(key, values) {
  return values.length > 0 ? { [key]: values } : {};
}

export function generateRegistry() {
  const siteUrl = readSiteUrl();
  const componentEntries = discoverComponents();
  const libEntries = discoverLib();

  const uiItems = componentEntries.map(({ slug, componentFile, meta, overlay }) => {
    const original = readFileSync(componentFile, "utf8");
    const canonical = canonicalizeImports(original, componentFile);
    const registryDependencies = deriveRegistryDependencies(
      slug,
      "registry:ui",
      canonical.content,
      canonical.localDependencies,
    );
    return {
      $schema: ITEM_SCHEMA_URL,
      name: slug,
      type: "registry:ui",
      title: meta.name,
      description: overlay.registryDescription,
      categories: [slugify(meta.category)],
      ...optionalList("dependencies", canonical.dependencies),
      ...optionalList("registryDependencies", registryDependencies),
      meta: buildUiItemMeta(meta, overlay, slug, siteUrl),
      files: [
        {
          path: `components/ui/${slug}.tsx`,
          content: canonical.content,
          type: "registry:ui",
          target: `@ui/${slug}.tsx`,
        },
      ],
    };
  });

  const libItems = libEntries.map(({ name, extension, sourceFile }) => {
    const original = readFileSync(sourceFile, "utf8");
    const canonical = canonicalizeImports(original, sourceFile);
    const registryDependencies = deriveRegistryDependencies(
      name,
      "registry:lib",
      canonical.content,
      canonical.localDependencies,
    );
    return {
      $schema: ITEM_SCHEMA_URL,
      name,
      type: "registry:lib",
      ...optionalList("dependencies", canonical.dependencies),
      ...optionalList("registryDependencies", registryDependencies),
      files: [
        {
          path: `lib/${name}.${extension}`,
          content: canonical.content,
          type: "registry:lib",
          target: `@lib/${name}.${extension}`,
        },
      ],
    };
  });

  const baseItem = {
    $schema: ITEM_SCHEMA_URL,
    name: "base",
    type: "registry:style",
    dependencies: [TOKENS_PACKAGE],
    css: buildBaseCss(),
  };

  const chat = convertChatCss(readFileSync(CHAT_CSS, "utf8"));
  const chatStylesItem = {
    $schema: ITEM_SCHEMA_URL,
    name: "chat-styles",
    type: "registry:style",
    registryDependencies: [`${REGISTRY_NAMESPACE}/base`],
    cssVars: { theme: chat.theme },
    css: chat.css,
  };

  const items = [
    baseItem,
    chatStylesItem,
    ...uiItems.sort((a, b) => a.name.localeCompare(b.name)),
    ...libItems.sort((a, b) => a.name.localeCompare(b.name)),
  ];

  const catalog = {
    $schema: REGISTRY_SCHEMA_URL,
    name: "bdesign",
    homepage: siteUrl,
    items: items.map(catalogItem),
  };

  const files = new Map();
  for (const item of items) files.set(`${item.name}.json`, serializeJson(item));
  files.set("registry.json", serializeJson(catalog));

  return { items, catalog, files, siteUrl, componentEntries, libEntries };
}

function omitKeys(object, keys) {
  return Object.fromEntries(Object.entries(object).filter(([key]) => !keys.has(key)));
}

function catalogItem(item) {
  const withoutSchema = omitKeys(item, new Set(["$schema"]));
  if (!withoutSchema.files) return withoutSchema;
  return {
    ...withoutSchema,
    files: withoutSchema.files.map((file) => omitKeys(file, new Set(["content"]))),
  };
}

function formatZodIssues(issues) {
  return issues
    .map((issue) => `${issue.path.length > 0 ? issue.path.join(".") : "<root>"}: ${issue.message}`)
    .join("; ");
}

function collectCssSelectors(cssObject, inKeyframes = false, selectors = new Set()) {
  for (const [key, value] of Object.entries(cssObject ?? {})) {
    if (key.startsWith("@keyframes ")) {
      continue;
    }
    if (key.startsWith("@")) {
      if (isPlainObject(value)) collectCssSelectors(value, inKeyframes, selectors);
      continue;
    }
    if (!inKeyframes) selectors.add(key);
  }
  return selectors;
}

function hasSelector(selectors, selector) {
  return [...selectors].some(
    (candidate) =>
      candidate === selector ||
      candidate.split(/\s*,\s*/).includes(selector) ||
      candidate.includes(selector),
  );
}

function hasClassSelector(selectors, className) {
  const pattern = new RegExp(`\\.${className.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`);
  return [...selectors].some((selector) => pattern.test(selector));
}

function computeTransitiveDependencies(itemsByName) {
  const cache = new Map();
  const visit = (name, stack = new Set()) => {
    if (cache.has(name)) return cache.get(name);
    if (stack.has(name)) return new Set();
    const item = itemsByName.get(name);
    if (!item) return new Set();
    const nextStack = new Set(stack).add(name);
    const result = new Set();
    for (const dependency of item.registryDependencies ?? []) {
      const target = dependency.slice(REGISTRY_NAMESPACE.length + 1);
      result.add(target);
      for (const transitive of visit(target, nextStack)) result.add(transitive);
    }
    cache.set(name, result);
    return result;
  };
  for (const name of itemsByName.keys()) visit(name);
  return cache;
}

export function validateRegistry(registry) {
  const errors = [];
  const { items, catalog, siteUrl, componentEntries, libEntries } = registry;
  const itemsByName = new Map();

  for (const item of items) {
    if (itemsByName.has(item.name)) errors.push(`duplicate item name "${item.name}"`);
    itemsByName.set(item.name, item);
    if (!ITEM_NAME_RE.test(item.name)) {
      errors.push(`item "${item.name}" name must be kebab-case`);
    }
    if (item.$schema !== ITEM_SCHEMA_URL) {
      errors.push(`item "${item.name}" must declare $schema ${ITEM_SCHEMA_URL}`);
    }
    const parsed = registryItemSchema.safeParse(item);
    if (!parsed.success) {
      errors.push(
        `item "${item.name}" fails registryItemSchema: ${formatZodIssues(parsed.error.issues)}`,
      );
    }
    const ownedText = JSON.stringify({
      title: item.title,
      description: item.description,
      meta: item.meta,
      categories: item.categories,
    });
    for (const finding of findLegacyNamespace(ownedText)) {
      errors.push(
        `item "${item.name}" metadata contains legacy namespace API "${finding.token}" — use flat named export ${finding.replacement ?? "Name/NamePart"} (DECISIONS D48)`,
      );
    }
    for (const file of item.files ?? []) {
      if (typeof file.content !== "string") continue;
      for (const finding of findLegacyNamespace(file.content)) {
        errors.push(
          `item "${item.name}" file ${file.path} contains legacy namespace API "${finding.token}" — use flat named export ${finding.replacement ?? "Name/NamePart"} (DECISIONS D48)`,
        );
      }
    }
  }

  const parsedCatalog = registrySchema.safeParse(catalog);
  if (!parsedCatalog.success) {
    errors.push(
      `registry.json fails registrySchema: ${formatZodIssues(parsedCatalog.error.issues)}`,
    );
  }
  if (catalog.$schema !== REGISTRY_SCHEMA_URL) {
    errors.push(`registry.json must declare $schema ${REGISTRY_SCHEMA_URL}`);
  }
  if (catalog.name !== "bdesign") errors.push('registry.json name must be "bdesign"');
  if (catalog.homepage !== siteUrl) {
    errors.push(`registry.json homepage must be ${siteUrl}`);
  }

  const uiItems = items.filter((item) => item.type === "registry:ui");
  const libItems = items.filter((item) => item.type === "registry:lib");
  const styleItems = items.filter((item) => item.type === "registry:style");
  if (items.length !== EXPECTED_UI_COUNT + EXPECTED_LIB_COUNT + EXPECTED_STYLE_NAMES.length) {
    errors.push(
      `expected ${EXPECTED_UI_COUNT + EXPECTED_LIB_COUNT + EXPECTED_STYLE_NAMES.length} registry items, found ${items.length}`,
    );
  }
  if (uiItems.length !== EXPECTED_UI_COUNT) {
    errors.push(`expected ${EXPECTED_UI_COUNT} registry:ui items, found ${uiItems.length}`);
  }
  if (libItems.length !== EXPECTED_LIB_COUNT) {
    errors.push(`expected ${EXPECTED_LIB_COUNT} registry:lib items, found ${libItems.length}`);
  }
  if (
    !isDeepStrictEqual(styleItems.map((item) => item.name).sort(), [...EXPECTED_STYLE_NAMES].sort())
  ) {
    errors.push(`expected style items ${EXPECTED_STYLE_NAMES.join(", ")}`);
  }

  const expectedUiNames = sorted(componentEntries.map((entry) => entry.slug));
  const actualUiNames = sorted(uiItems.map((item) => item.name));
  if (!isDeepStrictEqual(actualUiNames, expectedUiNames)) {
    errors.push("registry:ui item names do not match component directories");
  }
  try {
    const docsSlugs = sorted(readDocsRegistrySlugs());
    if (!isDeepStrictEqual(actualUiNames, docsSlugs)) {
      errors.push("registry:ui item names do not match apps/docs/lib/registry.ts slugs");
    }
  } catch (error) {
    errors.push(error.message);
  }
  const expectedLibNames = sorted(libEntries.map((entry) => entry.name));
  if (!isDeepStrictEqual(sorted(libItems.map((item) => item.name)), expectedLibNames)) {
    errors.push("registry:lib item names do not match lib source files");
  }

  if (catalog.items.length !== items.length) {
    errors.push(`registry.json item count ${catalog.items.length} != ${items.length}`);
  }
  const catalogNames = catalog.items.map((item) => item.name);
  if (!isDeepStrictEqual(sorted(catalogNames), sorted(items.map((item) => item.name)))) {
    errors.push("registry.json item names do not match emitted item names");
  }
  if (new Set(catalogNames).size !== catalogNames.length) {
    errors.push("registry.json contains duplicate item names");
  }
  for (const expected of items) {
    const actual = catalog.items.find((item) => item.name === expected.name);
    if (!actual) continue;
    if (!isDeepStrictEqual(actual, catalogItem(expected))) {
      errors.push(`registry.json metadata for "${expected.name}" is stale`);
    }
    if ((actual.files ?? []).some((file) => "content" in file)) {
      errors.push(`registry.json item "${expected.name}" includes file content`);
    }
  }

  const allRegistryDeps = new Set();
  const allDependencies = new Set();
  const targets = new Map();
  for (const item of items) {
    const registryDependencies = item.registryDependencies ?? [];
    const dependencies = item.dependencies ?? [];
    if (!isDeepStrictEqual(registryDependencies, sorted(registryDependencies))) {
      errors.push(`item "${item.name}" registryDependencies must be sorted and unique`);
    }
    if (!isDeepStrictEqual(dependencies, sorted(dependencies))) {
      errors.push(`item "${item.name}" dependencies must be sorted and unique`);
    }
    for (const dependency of registryDependencies) {
      allRegistryDeps.add(dependency);
      if (!REGISTRY_DEPENDENCY_RE.test(dependency)) {
        errors.push(`item "${item.name}" has invalid registry dependency "${dependency}"`);
        continue;
      }
      const target = dependency.slice(REGISTRY_NAMESPACE.length + 1);
      if (target === item.name) errors.push(`item "${item.name}" depends on itself`);
      if (!itemsByName.has(target)) {
        errors.push(`item "${item.name}" depends on missing registry item "${dependency}"`);
      }
    }
    for (const dependency of dependencies) {
      allDependencies.add(dependency);
      if (!PACKAGE_NAME_RE.test(dependency)) {
        errors.push(
          `item "${item.name}" has invalid unversioned package dependency "${dependency}"`,
        );
      }
      if (EXCLUDED_PACKAGES.has(dependency)) {
        errors.push(`item "${item.name}" must not declare ${dependency}`);
      }
    }
    for (const file of item.files ?? []) {
      if (!file.target) {
        errors.push(`item "${item.name}" file ${file.path} has no target`);
        continue;
      }
      if (targets.has(file.target)) {
        errors.push(
          `duplicate target "${file.target}" in "${item.name}" and "${targets.get(file.target)}"`,
        );
      }
      targets.set(file.target, item.name);
    }
  }

  try {
    topologicalSort(items);
  } catch (error) {
    errors.push(error.message);
  }

  const componentBySlug = new Map(componentEntries.map((entry) => [entry.slug, entry]));
  const libByName = new Map(libEntries.map((entry) => [entry.name, entry]));
  const filesByItem = new Map();
  const transitiveDependencies = computeTransitiveDependencies(itemsByName);

  for (const item of items) {
    if (item.type === "registry:style") {
      if ((item.files ?? []).length > 0) {
        errors.push(`style item "${item.name}" must not ship files`);
      }
      continue;
    }
    if (item.type !== "registry:ui" && item.type !== "registry:lib") {
      errors.push(`unexpected item type "${item.type}" on "${item.name}"`);
      continue;
    }

    const files = item.files ?? [];
    if (files.length !== 1) {
      errors.push(`item "${item.name}" must ship exactly one file, found ${files.length}`);
      continue;
    }
    const [file] = files;
    filesByItem.set(item.name, file);
    if (!file.content || typeof file.content !== "string") {
      errors.push(`item "${item.name}" file content is empty`);
      continue;
    }
    if (file.type !== item.type) {
      errors.push(`item "${item.name}" file type ${file.type} must equal ${item.type}`);
    }
    if (FORBIDDEN_FILE_RE.test(file.path)) {
      errors.push(`item "${item.name}" ships forbidden file ${file.path}`);
    }
    if (/from\s+["']vitest["']/.test(file.content)) {
      errors.push(`item "${item.name}" ships test content`);
    }

    if (item.type === "registry:ui") {
      const component = componentBySlug.get(item.name);
      if (!component) continue;
      const expectedPath = `components/ui/${item.name}.tsx`;
      const expectedTarget = `@ui/${item.name}.tsx`;
      if (file.path !== expectedPath) {
        errors.push(`item "${item.name}" path must be ${expectedPath}`);
      }
      if (file.target !== expectedTarget) {
        errors.push(`item "${item.name}" target must be ${expectedTarget}`);
      }
      if (!file.target?.startsWith("@ui/")) {
        errors.push(`item "${item.name}" target must start with @ui/`);
      }
      if (item.title !== component.meta.name) {
        errors.push(`item "${item.name}" title must come from meta.json`);
      }
      if (item.description !== component.overlay.registryDescription) {
        errors.push(
          `item "${item.name}" description must match content/en/components.json registryDescription`,
        );
      }
      if (
        typeof item.description !== "string" ||
        item.description.trim().length === 0 ||
        [...item.description].length > REGISTRY_DESCRIPTION_MAX_LENGTH
      ) {
        errors.push(
          `item "${item.name}" description must be 1-${REGISTRY_DESCRIPTION_MAX_LENGTH} characters`,
        );
      }
      if (!isDeepStrictEqual(item.categories, [slugify(component.meta.category)])) {
        errors.push(`item "${item.name}" categories must be [${slugify(component.meta.category)}]`);
      }
      if (item.docs !== undefined) {
        errors.push(`item "${item.name}" must not set top-level docs; use meta.links.docs`);
      }
      if (
        !isDeepStrictEqual(
          item.meta,
          buildUiItemMeta(component.meta, component.overlay, item.name, siteUrl),
        )
      ) {
        errors.push(`item "${item.name}" meta must derive from meta.json and the English overlay`);
      }
      if (item.meta?.links?.docs !== `${siteUrl}/docs/components/${item.name}/`) {
        errors.push(`item "${item.name}" meta.links.docs URL is incorrect`);
      }
      const source = readFileSync(component.componentFile, "utf8");
      const fresh = canonicalizeImports(source, component.componentFile);
      if (file.content !== fresh.content) {
        errors.push(`item "${item.name}" content is not the canonicalized source`);
      } else if (
        maskModuleSpecifiers(source, component.componentFile) !==
        maskModuleSpecifiers(file.content, component.componentFile)
      ) {
        errors.push(`item "${item.name}" changed non-import source`);
      }
      if (!source.startsWith('"use client";') || !file.content.startsWith('"use client";')) {
        errors.push(`component "${item.name}" must start with "use client";`);
      }
    } else {
      const lib = libByName.get(item.name);
      if (!lib) continue;
      const expectedPath = `lib/${lib.name}.${lib.extension}`;
      const expectedTarget = `@lib/${lib.name}.${lib.extension}`;
      if (file.path !== expectedPath) {
        errors.push(`lib "${item.name}" path must be ${expectedPath}`);
      }
      if (file.target !== expectedTarget) {
        errors.push(`lib "${item.name}" target must be ${expectedTarget}`);
      }
      if (!file.target?.startsWith("@lib/")) {
        errors.push(`lib "${item.name}" target must start with @lib/`);
      }
      const source = readFileSync(lib.sourceFile, "utf8");
      const fresh = canonicalizeImports(source, lib.sourceFile);
      if (file.content !== fresh.content) {
        errors.push(`lib "${item.name}" content is not the canonicalized source`);
      } else if (
        maskModuleSpecifiers(source, lib.sourceFile) !==
        maskModuleSpecifiers(file.content, lib.sourceFile)
      ) {
        errors.push(`lib "${item.name}" changed non-import source`);
      }
      if (source.startsWith('"use client";') && !file.content.startsWith('"use client";')) {
        errors.push(`lib "${item.name}" must keep "use client";`);
      }
    }

    const specifiers = listModuleSpecifiers(file.content, file.path);
    const localDependencies = [];
    const externalDependencies = new Set();
    for (const specifier of specifiers) {
      if (specifier.startsWith(".")) {
        errors.push(`item "${item.name}" still contains relative import "${specifier}"`);
        continue;
      }
      if (specifier.startsWith("@/registry/")) {
        errors.push(`item "${item.name}" contains forbidden alias import "${specifier}"`);
        continue;
      }
      if (specifier.startsWith("@/components/ui/")) {
        const target = specifier.slice("@/components/ui/".length);
        if (!itemsByName.has(target)) {
          errors.push(`item "${item.name}" imports missing component item "${target}"`);
        } else if (target === item.name) {
          errors.push(`item "${item.name}" imports itself`);
        }
        if (!(item.registryDependencies ?? []).includes(`${REGISTRY_NAMESPACE}/${target}`)) {
          errors.push(`item "${item.name}" imports ${target} without a direct registryDependency`);
        }
        localDependencies.push(target);
        continue;
      }
      if (specifier.startsWith("@/lib/")) {
        const target = specifier.slice("@/lib/".length);
        if (!itemsByName.has(target)) {
          errors.push(`item "${item.name}" imports missing lib item "${target}"`);
        } else if (target === item.name) {
          errors.push(`item "${item.name}" imports itself`);
        }
        if (!(item.registryDependencies ?? []).includes(`${REGISTRY_NAMESPACE}/${target}`)) {
          errors.push(`item "${item.name}" imports ${target} without a direct registryDependency`);
        }
        localDependencies.push(target);
        continue;
      }
      if (specifier.startsWith("@/")) {
        errors.push(`item "${item.name}" uses unsupported alias import "${specifier}"`);
        continue;
      }
      const root = packageRootForSpecifier(specifier);
      if (root && !EXCLUDED_PACKAGES.has(root)) externalDependencies.add(root);
    }

    let expectedRegistryDependencies;
    try {
      expectedRegistryDependencies = deriveRegistryDependencies(
        item.name,
        item.type,
        file.content,
        localDependencies,
      );
    } catch (error) {
      errors.push(error.message);
      continue;
    }
    if (!isDeepStrictEqual(item.registryDependencies ?? [], expectedRegistryDependencies)) {
      errors.push(
        `item "${item.name}" registryDependencies must be ${expectedRegistryDependencies.join(", ") || "empty"}`,
      );
    }
    if (!isDeepStrictEqual(item.dependencies ?? [], sorted(externalDependencies))) {
      errors.push(
        `item "${item.name}" dependencies must match its imports (${sorted(externalDependencies).join(", ") || "none"})`,
      );
    }
    const references = extractStyleReferences(file.content);
    const usesChatClasses = requiresChatStyles(file.content);
    const declaresChatStyles = (item.registryDependencies ?? []).includes("@bdesign/chat-styles");
    if (usesChatClasses && !declaresChatStyles) {
      errors.push(`item "${item.name}" uses chat classes without @bdesign/chat-styles`);
    }
    if (!usesChatClasses && declaresChatStyles) {
      errors.push(`item "${item.name}" declares @bdesign/chat-styles without using chat classes`);
    }
    if (references.usesMdState && !transitiveDependencies.get(item.name)?.has("base")) {
      errors.push(
        `item "${item.name}" uses md-state without a transitive @bdesign/base dependency`,
      );
    }
    if (uiItems.includes(item) && !(item.registryDependencies ?? []).includes("@bdesign/base")) {
      errors.push(`component "${item.name}" must depend on @bdesign/base`);
    }
  }

  const baseItem = itemsByName.get("base");
  const chatStylesItem = itemsByName.get("chat-styles");
  if (!baseItem) errors.push('missing style item "base"');
  if (!chatStylesItem) errors.push('missing style item "chat-styles"');

  if (baseItem) {
    if (!isDeepStrictEqual(baseItem.dependencies, [TOKENS_PACKAGE])) {
      errors.push(`base dependencies must be ["${TOKENS_PACKAGE}"]`);
    }
    if ((baseItem.registryDependencies ?? []).length > 0) {
      errors.push("base must have no registryDependencies");
    }
    const expectedBaseCss = buildBaseCss();
    if (!isDeepStrictEqual(baseItem.css, expectedBaseCss)) {
      errors.push("base css must be derived from md-state.css via PostCSS");
    }
    for (const importRule of [
      `@import "${TOKENS_PACKAGE}/tailwind.css"`,
      `@import "${TOKENS_PACKAGE}/styles.css"`,
    ]) {
      if (!(importRule in (baseItem.css ?? {}))) {
        errors.push(`base css must include ${importRule}`);
      }
    }
    const selectors = collectCssSelectors(baseItem.css ?? {});
    if (!hasSelector(selectors, ".md-state")) {
      errors.push("base css must define .md-state styles");
    }
  }

  if (chatStylesItem) {
    if (!isDeepStrictEqual(chatStylesItem.registryDependencies, [`${REGISTRY_NAMESPACE}/base`])) {
      errors.push("chat-styles must depend on @bdesign/base");
    }
    if ((chatStylesItem.dependencies ?? []).length > 0) {
      errors.push("chat-styles must not declare npm dependencies directly");
    }
    const expectedChat = convertChatCss(readFileSync(CHAT_CSS, "utf8"));
    if (!isDeepStrictEqual(chatStylesItem.cssVars?.theme, expectedChat.theme)) {
      errors.push("chat-styles cssVars.theme must be derived from chat.css via PostCSS");
    }
    if (!isDeepStrictEqual(chatStylesItem.css, expectedChat.css)) {
      errors.push("chat-styles css must be derived from chat.css via PostCSS");
    }
    const theme = chatStylesItem.cssVars?.theme ?? {};
    if (!isPlainObject(theme) || Object.keys(theme).length === 0) {
      errors.push("chat-styles must define theme variables");
    }
    for (const [key, value] of Object.entries(theme)) {
      if (key.startsWith("--")) {
        errors.push(`chat-styles theme key "${key}" must omit the leading --`);
      }
      if (typeof value !== "string" || value.length === 0) {
        errors.push(`chat-styles theme variable "${key}" must have a value`);
      }
    }
    const css = chatStylesItem.css ?? {};
    const keyframeNames = new Set(
      Object.keys(css)
        .filter((key) => key.startsWith("@keyframes "))
        .map((key) => key.slice("@keyframes ".length).trim()),
    );
    const selectors = collectCssSelectors(css);
    if (!hasClassSelector(selectors, "bds-chat-shimmer-text")) {
      errors.push("chat-styles must define .bds-chat-shimmer-text");
    }
    if (!hasClassSelector(selectors, "bds-chat-skeleton-surface")) {
      errors.push("chat-styles must define .bds-chat-skeleton-surface");
    }

    const reducedMotionKey = "@media (prefers-reduced-motion: reduce)";
    const reducedMotion = css[reducedMotionKey];
    if (!isPlainObject(reducedMotion)) {
      errors.push(`chat-styles must define ${reducedMotionKey}`);
    } else {
      const reducedSelectors = collectCssSelectors(reducedMotion);
      if (!hasClassSelector(reducedSelectors, "bds-chat-shimmer-text")) {
        errors.push("chat-styles reduced-motion block must cover .bds-chat-shimmer-text");
      }
      for (const pseudo of [
        "::view-transition-group(*)",
        "::view-transition-old(*)",
        "::view-transition-new(*)",
      ]) {
        if (!hasSelector(reducedSelectors, pseudo)) {
          errors.push(`chat-styles reduced-motion block must cover ${pseudo}`);
        }
      }
    }
    const forcedColorsKey = "@media (forced-colors: active)";
    const forcedColors = css[forcedColorsKey];
    if (!isPlainObject(forcedColors)) {
      errors.push(`chat-styles must define ${forcedColorsKey}`);
    } else if (!hasClassSelector(collectCssSelectors(forcedColors), "bds-chat-shimmer-text")) {
      errors.push("chat-styles forced-colors block must cover .bds-chat-shimmer-text");
    }

    for (const item of [...uiItems, ...libItems]) {
      const file = filesByItem.get(item.name);
      if (!file) continue;
      const references = extractStyleReferences(file.content);
      for (const animation of references.chatAnimations) {
        if (!(animation in theme)) {
          errors.push(
            `item "${item.name}" uses ${animation} without a matching chat-styles theme variable`,
          );
          continue;
        }
        const keyframe = normalizeCssWhitespace(String(theme[animation])).split(" ")[0];
        if (!keyframeNames.has(keyframe)) {
          errors.push(
            `chat-styles theme variable ${animation} references missing @keyframes ${keyframe}`,
          );
        }
      }
      for (const selectorClass of references.chatSelectors) {
        if (!hasClassSelector(selectors, selectorClass)) {
          errors.push(`item "${item.name}" uses .${selectorClass} without a chat-styles rule`);
        }
      }
      if (
        (references.chatAnimations.length > 0 || references.chatSelectors.length > 0) &&
        !(item.registryDependencies ?? []).includes("@bdesign/chat-styles")
      ) {
        errors.push(
          `item "${item.name}" uses chat styles without depending on @bdesign/chat-styles`,
        );
      }
    }
  }

  const reactPackage = readJson(REACT_PACKAGE_FILE);
  const tokensPackage = readJson(TOKENS_PACKAGE_FILE);
  const reactDependencies = reactPackage.dependencies ?? {};
  for (const dependency of allDependencies) {
    if (!PACKAGE_NAME_RE.test(dependency)) continue;
    if (dependency === TOKENS_PACKAGE) {
      if (tokensPackage.name !== TOKENS_PACKAGE) {
        errors.push(`${TOKENS_PACKAGE} is not declared in packages/tokens/package.json`);
      } else if (typeof tokensPackage.version !== "string" || tokensPackage.version.length === 0) {
        errors.push(`${TOKENS_PACKAGE} has no version in packages/tokens/package.json`);
      } else {
        const reactDep = reactDependencies[TOKENS_PACKAGE];
        if (!reactDep) {
          errors.push(
            `${TOKENS_PACKAGE} is not a dependency of @pterosaurscannotfly/bdesign-react`,
          );
        } else if (reactDep === "workspace:*") {
          if (reactPackage.version !== tokensPackage.version) {
            errors.push(
              `${TOKENS_PACKAGE} version ${tokensPackage.version} does not match react package version ${reactPackage.version}`,
            );
          }
        } else if (reactDep !== tokensPackage.version) {
          errors.push(
            `${TOKENS_PACKAGE} version ${tokensPackage.version} does not match react dependency ${reactDep}`,
          );
        }
      }
      continue;
    }
    if (!(dependency in reactDependencies)) {
      errors.push(
        `dependency "${dependency}" is not declared in packages/react/package.json dependencies`,
      );
    }
  }

  for (const item of uiItems) {
    if (!transitiveDependencies.get(item.name)?.has("base")) {
      errors.push(`component "${item.name}" does not transitively depend on base`);
    }
  }
  if (
    allRegistryDeps.size !==
    items.reduce((count, item) => count + (item.registryDependencies?.length ?? 0), 0)
  ) {
    const nonUnique = items.filter(
      (item) =>
        new Set(item.registryDependencies ?? []).size !== (item.registryDependencies ?? []).length,
    );
    for (const item of nonUnique)
      errors.push(`item "${item.name}" has duplicate registryDependencies`);
  }

  return errors;
}

export function fingerprintRegistry(registry) {
  return [...registry.files.entries()]
    .map(([name, content]) => `${name}\u0000${content}`)
    .join("\u0000");
}

function assertValid(registry) {
  const errors = validateRegistry(registry);
  if (errors.length > 0) {
    throw new Error(
      `registry validation failed with ${errors.length} error(s):\n${errors
        .map((error) => `  - ${error}`)
        .join("\n")}`,
    );
  }
}

export function writeRegistry(registry = generateRegistry()) {
  assertValid(registry);
  mkdirSync(REGISTRY_OUT_DIR, { recursive: true });
  for (const name of readdirSync(REGISTRY_OUT_DIR)) {
    if (name.endsWith(".json")) rmSync(join(REGISTRY_OUT_DIR, name));
  }
  for (const [name, content] of registry.files) {
    writeFileSync(join(REGISTRY_OUT_DIR, name), content, "utf8");
  }
  const ui = registry.items.filter((item) => item.type === "registry:ui").length;
  const lib = registry.items.filter((item) => item.type === "registry:lib").length;
  const style = registry.items.filter((item) => item.type === "registry:style").length;
  console.log(
    `registry: ${registry.items.length} items (${ui} ui, ${lib} lib, ${style} style) + registry.json written to ${posixPath(relative(REPO_DIR, REGISTRY_OUT_DIR))}`,
  );
  return registry;
}

export function checkRegistry() {
  const first = generateRegistry();
  assertValid(first);
  const second = generateRegistry();
  if (fingerprintRegistry(first) !== fingerprintRegistry(second)) {
    throw new Error("registry generation is not deterministic");
  }
  const ui = first.items.filter((item) => item.type === "registry:ui").length;
  const lib = first.items.filter((item) => item.type === "registry:lib").length;
  const style = first.items.filter((item) => item.type === "registry:style").length;
  console.log(
    `registry check passed: ${first.items.length} items (${ui} ui, ${lib} lib, ${style} style) + registry.json, official schemas valid, graph acyclic`,
  );
  return first;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    if (process.argv.includes("--check")) checkRegistry();
    else writeRegistry();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
