import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { packageManagers, type InstallationData, type PackageManager } from "./install";

type RegistryItemType = "registry:ui" | "registry:lib" | "registry:style";

type RegistryFile = { path: string; type: string; target?: string; content: string };

type RegistryItem = {
  name: string;
  type: RegistryItemType;
  title?: string;
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files?: RegistryFile[];
  css?: Record<string, unknown>;
  cssVars?: { theme?: Record<string, string> };
};

const REGISTRY_NAMESPACE = "@bdesign/";
const REGISTRY_DIR = resolve(process.cwd(), "public/r");
const REACT_SOURCE_DIR = resolve(process.cwd(), "../../packages/react/src");
const MD_STATE_CSS = resolve(REACT_SOURCE_DIR, "md-state.css");
const CHAT_CSS = resolve(REACT_SOURCE_DIR, "chat.css");

const CLI_COMMANDS: Record<PackageManager, (slug: string) => string> = {
  pnpm: (slug) => `pnpm dlx shadcn@latest add @bdesign/${slug}`,
  npm: (slug) => `npx shadcn@latest add @bdesign/${slug}`,
  yarn: (slug) => `yarn dlx shadcn@latest add @bdesign/${slug}`,
  bun: (slug) => `bunx --bun shadcn@latest add @bdesign/${slug}`,
};

const DEPENDENCY_COMMANDS: Record<PackageManager, (packages: string) => string> = {
  pnpm: (packages) => `pnpm add ${packages}`,
  npm: (packages) => `npm install ${packages}`,
  yarn: (packages) => `yarn add ${packages}`,
  bun: (packages) => `bun add ${packages}`,
};

let itemsCache: Map<string, RegistryItem> | undefined;
let mdStateCssCache: string | undefined;
let chatCssCache: string | undefined;

function fail(message: string): never {
  throw new Error(`install-data: ${message}`);
}

function commandRecord(
  commands: Record<PackageManager, (value: string) => string>,
  value: string,
): Record<PackageManager, string> {
  return Object.fromEntries(
    packageManagers.map((manager) => [manager, commands[manager](value)]),
  ) as Record<PackageManager, string>;
}

/** Reads every generated item JSON under public/r; the catalog itself is skipped. */
export function loadRegistryItems(): Map<string, RegistryItem> {
  if (itemsCache) return itemsCache;
  if (!existsSync(REGISTRY_DIR)) {
    fail(
      `missing registry directory ${REGISTRY_DIR}; run \`pnpm --filter @pterosaurscannotfly/docs registry\` first`,
    );
  }
  const items = new Map<string, RegistryItem>();
  for (const file of readdirSync(REGISTRY_DIR).sort()) {
    if (!file.endsWith(".json") || file === "registry.json") continue;
    const item = JSON.parse(readFileSync(resolve(REGISTRY_DIR, file), "utf8")) as RegistryItem;
    if (typeof item?.name !== "string" || item.name.length === 0) {
      fail(`registry item ${file} has no name`);
    }
    if (items.has(item.name)) fail(`duplicate registry item "${item.name}"`);
    items.set(item.name, item);
  }
  if (items.size === 0) fail(`no registry items found in ${REGISTRY_DIR}`);
  itemsCache = items;
  return items;
}

function readSourceCss(path: string, label: string): string {
  if (!existsSync(path)) fail(`missing ${label} at ${path}`);
  return readFileSync(path, "utf8").trim();
}

/**
 * Returns the item and its transitive registry dependencies in post-order, so
 * every dependency precedes the items that import it and the root comes last.
 * Missing items, unsupported namespaces, and cycles fail with the offending chain.
 */
function transitiveClosure(slug: string, items: Map<string, RegistryItem>): RegistryItem[] {
  const ordered: RegistryItem[] = [];
  const visited = new Set<string>();
  const visit = (name: string, trail: string[]): void => {
    if (visited.has(name)) return;
    if (trail.includes(name)) fail(`registry dependency cycle: ${[...trail, name].join(" -> ")}`);
    const item = items.get(name);
    if (!item) fail(`registry item "${name}" is missing (required by ${trail.at(-1) ?? slug})`);
    for (const dependency of item.registryDependencies ?? []) {
      if (!dependency.startsWith(REGISTRY_NAMESPACE)) {
        fail(`item "${item.name}" has unsupported registry dependency "${dependency}"`);
      }
      visit(dependency.slice(REGISTRY_NAMESPACE.length), [...trail, name]);
    }
    visited.add(name);
    ordered.push(item);
  };
  visit(slug, []);
  return ordered;
}

/**
 * Builds the Manual installation data for one component from public/r item JSON
 * and the source CSS files. Throws when public/r is missing, an item or file is
 * absent, the closure cycles, or a style item lacks its prerequisites.
 */
export function getComponentInstallation(slug: string): InstallationData {
  const items = loadRegistryItems();
  const closure = transitiveClosure(slug, items);
  const root = items.get(slug);
  if (!root) fail(`missing component item "${slug}"`);
  if (root.type !== "registry:ui") fail(`component "${slug}" is not a registry:ui item`);

  const files: { path: string; code: string }[] = [];
  const seenPaths = new Set<string>();
  for (const item of closure) {
    if (item.type === "registry:style") {
      if ((item.files ?? []).length > 0) fail(`style item "${item.name}" must not ship files`);
      continue;
    }
    const itemFiles = item.files ?? [];
    if (itemFiles.length === 0) fail(`registry item "${item.name}" ships no files`);
    for (const file of itemFiles) {
      if (typeof file.path !== "string" || file.path.length === 0) {
        fail(`registry item "${item.name}" has a file without a path`);
      }
      if (typeof file.content !== "string" || file.content.length === 0) {
        fail(`registry file "${file.path}" in "${item.name}" has no content`);
      }
      if (seenPaths.has(file.path)) fail(`duplicate install file "${file.path}"`);
      seenPaths.add(file.path);
      files.push({ path: file.path, code: file.content });
    }
  }
  if (files.length === 0) fail(`component "${slug}" has no source files`);

  const dependencies = [...new Set(closure.flatMap((item) => item.dependencies ?? []))].sort();
  if (dependencies.length === 0) fail(`component "${slug}" has no npm dependencies`);

  const base = closure.find((item) => item.name === "base" && item.type === "registry:style");
  if (!base) fail(`component "${slug}" closure does not include the base style item`);
  const tokenImports = Object.keys(base.css ?? {}).filter((key) => key.startsWith("@import "));
  if (tokenImports.length === 0) fail(`base style item has no token @import rules`);
  const usesChatStyles = closure.some(
    (item) => item.name === "chat-styles" && item.type === "registry:style",
  );
  mdStateCssCache ??= readSourceCss(MD_STATE_CSS, "md-state.css");
  const appCss = [
    '@import "tailwindcss";',
    ...tokenImports.map((key) => `${key};`),
    ...(usesChatStyles ? ['@import "./chat.css";'] : []),
    "",
    mdStateCssCache,
    "",
  ].join("\n");

  const styles = [{ path: "app.css", code: appCss }];
  if (usesChatStyles) {
    chatCssCache ??= readSourceCss(CHAT_CSS, "chat.css");
    styles.push({ path: "chat.css", code: `${chatCssCache}\n` });
  }

  return {
    slug,
    cliCommands: commandRecord(CLI_COMMANDS, slug),
    dependencyCommands: commandRecord(DEPENDENCY_COMMANDS, dependencies.join(" ")),
    dependencies,
    files,
    styles,
    usesChatStyles,
  };
}
