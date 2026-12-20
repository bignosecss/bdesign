#!/usr/bin/env node
/**
 * Generate the docs registry from component metadata and source types.
 *
 * Outputs:
 *   lib/registry.ts  data only (meta + props), safe to import from server components
 *   lib/demo-map.ts  client module that statically imports every demo file
 *
 * The demo map is separate because demo components are client references; a server
 * component cannot receive them as props, but it can render a client component that
 * looks them up by name.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { withCompilerOptions } from "react-docgen-typescript";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP_DIR = join(HERE, "..");
const COMPONENTS_DIR = join(APP_DIR, "../../packages/react/src/components");

const CATEGORY_ORDER = [
  "Typography",
  "Actions",
  "Forms",
  "Content",
  "Conversation",
  "Navigation",
  "Overlays",
  "Feedback",
];

const parser = withCompilerOptions(
  {
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    esModuleInterop: true,
    skipLibCheck: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
  },
  {
    savePropValueAsString: true,
    shouldExtractLiteralValuesFromEnum: true,
    // Keep bdesign's own props; drop React's inherited DOM attributes.
    propFilter: (prop) => {
      if (!prop.parent) return true;
      return !prop.parent.fileName.includes("@types/react");
    },
  },
);

function slugify(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

function presentType(prop) {
  const name = prop.type?.name ?? "unknown";
  if (name === "enum" && Array.isArray(prop.type?.value)) {
    return prop.type.value.map((entry) => entry.value).join(" | ");
  }
  return name
    .replace(/\s*\|\s*null\s*\|\s*undefined/g, "")
    .replace(/\s*\|\s*undefined/g, "")
    .trim();
}

/** Split a demo module into its `export const` blocks, including one on line 1. */
function extractDemoBlocks(source) {
  const matches = [...source.matchAll(/^export const (\w+)/gm)];
  return matches.map((match, index) => {
    const start = match.index ?? 0;
    const end =
      index + 1 < matches.length ? (matches[index + 1].index ?? source.length) : source.length;
    return { name: match[1], code: source.slice(start, end).trim() };
  });
}

function demoBlocks(name) {
  const file = join(COMPONENTS_DIR, name, `${name}.demo.tsx`);
  return extractDemoBlocks(readFileSync(file, "utf8"));
}

const PATTERN_DEMOS_DIR = join(APP_DIR, "components/pattern-demos");

function patternDemoBlocks(file) {
  return extractDemoBlocks(readFileSync(file, "utf8"));
}

const patternEntries = Object.fromEntries(
  (existsSync(PATTERN_DEMOS_DIR) ? readdirSync(PATTERN_DEMOS_DIR) : [])
    .filter((name) => name.endsWith(".demo.tsx"))
    .sort()
    .map((name) => [
      name.replace(/\.demo\.tsx$/, ""),
      patternDemoBlocks(join(PATTERN_DEMOS_DIR, name)),
    ]),
);

function ownProps(name) {
  const file = join(COMPONENTS_DIR, name, `${name}.tsx`);
  try {
    const docs = parser.parse(file);
    const component = docs.find((doc) => doc.displayName === name) ?? docs[0];
    if (!component) return [];
    return Object.entries(component.props).map(([propName, prop]) => ({
      name: propName,
      type: presentType(prop),
      required: Boolean(prop.required),
      defaultValue: prop.defaultValue?.value,
      description: prop.description ?? "",
    }));
  } catch (error) {
    console.warn(`warning: could not read props for ${name}: ${error.message}`);
    return [];
  }
}

const dirs = readdirSync(COMPONENTS_DIR)
  .filter((name) => statSync(join(COMPONENTS_DIR, name)).isDirectory())
  .sort();

const entries = dirs.map((name) => {
  const meta = JSON.parse(readFileSync(join(COMPONENTS_DIR, name, `${name}.meta.json`), "utf8"));
  return {
    name,
    slug: slugify(name),
    category: meta.category,
    status: meta.status,
    since: meta.since ?? "0.1.0",
    description: meta.description,
    meta,
    props: ownProps(name),
    demos: demoBlocks(name),
  };
});

entries.sort((a, b) => {
  const categoryDelta = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
  return categoryDelta !== 0 ? categoryDelta : a.name.localeCompare(b.name);
});

const categories = CATEGORY_ORDER.map((category) => ({
  name: category,
  components: entries.filter((entry) => entry.category === category).map((entry) => entry.slug),
})).filter((category) => category.components.length > 0);

const registrySource = `// GENERATED FILE - run \`pnpm --filter @bignosecss/docs registry\` after changing component metadata.
export type PropRow = {
  name: string;
  type: string;
  required: boolean;
  defaultValue?: string;
  description: string;
};

export type RegistryEntry = {
  name: string;
  slug: string;
  category: string;
  status: string;
  since: string;
  description: string;
  meta: Record<string, unknown>;
  props: PropRow[];
  demos: { name: string; code: string }[];
};

export const registry: RegistryEntry[] = ${JSON.stringify(entries, null, 2)};

export const categories: { name: string; components: string[] }[] = ${JSON.stringify(
  categories,
  null,
  2,
)};

export function getEntry(slug: string): RegistryEntry | undefined {
  return registry.find((entry) => entry.slug === slug);
}
`;

const demoMapSource = `// GENERATED FILE - run \`pnpm --filter @bignosecss/docs registry\` after adding a component.
"use client";

import type { ComponentType } from "react";
${entries
  .map(
    (entry) =>
      `import * as ${entry.name}Demos from "../../../packages/react/src/components/${entry.name}/${entry.name}.demo";`,
  )
  .join("\n")}

export const demoMap: Record<string, Record<string, ComponentType>> = {
${entries.map((entry) => `  ${entry.name}: ${entry.name}Demos as unknown as Record<string, ComponentType>,`).join("\n")}
};
`;

const patternRegistrySource = `// GENERATED FILE - run \`pnpm --filter @bignosecss/docs registry\` after changing pattern demos.
export type PatternDemoCode = { name: string; code: string };

export const patternDemos: Record<string, PatternDemoCode[]> = ${JSON.stringify(patternEntries, null, 2)};

export function getPatternDemoCode(file: string, name: string): string {
  const demo = patternDemos[file]?.find((entry) => entry.name === name);
  if (!demo) throw new Error("missing pattern demo: " + file + "/" + name);
  return demo.code;
}
`;

const outputs = [
  ["lib/registry.ts", registrySource],
  ["lib/demo-map.ts", demoMapSource],
  ["lib/pattern-registry.ts", patternRegistrySource],
];

if (process.argv.includes("--check")) {
  const stale = outputs.filter(([file, content]) => {
    const target = join(APP_DIR, file);
    return !existsSync(target) || readFileSync(target, "utf8") !== content;
  });
  if (stale.length > 0) {
    console.error(`registry is stale: ${stale.map(([file]) => file).join(", ")}`);
    console.error("run `pnpm --filter @bignosecss/docs registry`");
    process.exit(1);
  }
} else {
  mkdirSync(join(APP_DIR, "lib"), { recursive: true });
  for (const [file, content] of outputs) writeFileSync(join(APP_DIR, file), content, "utf8");
}

const withProps = entries.filter((entry) => entry.props.length > 0).length;
console.log(`registry: ${entries.length} components, ${withProps} with extracted props`);
for (const entry of entries) {
  console.log(
    `  ${entry.slug.padEnd(14)} ${entry.category.padEnd(12)} ${entry.props.length} props`,
  );
}
