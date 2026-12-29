#!/usr/bin/env node
/**
 * Generate the docs registry from component metadata and source types.
 *
 * Outputs:
 *   lib/registry.ts                  data only (meta + props + zh demos), safe from server components
 *   lib/demo-map.ts                  client module importing every zh demo file
 *   lib/pattern-registry.ts          zh pattern demo code
 *   lib/demo-map.en.ts               client module importing English demo files when present
 *   lib/pattern-demo-map.ts          client map selecting English or zh pattern demo modules
 *   content/generated/demo-code-en.ts      English demo code when present, zh fallback
 *   content/generated/pattern-registry-en.ts  English pattern code when present, zh fallback
 *
 * The demo maps are separate because demo components are client references; a server
 * component cannot receive them as props, but it can render a client component that
 * looks them up by name. T2 adds `<Name>.demo.en.tsx` / `<file>.demo.en.tsx` files;
 * until then the English locale falls back to the zh demo source and
 * scripts/check-translations.mjs reports the missing files. The existing registry
 * and zh demo outputs stay byte-stable.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { withCompilerOptions } from "react-docgen-typescript";
import { slugify } from "./lib/slugify.mjs";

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

function englishDemoBlocks(name) {
  const file = join(COMPONENTS_DIR, name, `${name}.demo.en.tsx`);
  return existsSync(file) ? extractDemoBlocks(readFileSync(file, "utf8")) : null;
}

const PATTERN_DEMOS_DIR = join(APP_DIR, "components/pattern-demos");

function patternDemoBlocks(file) {
  return extractDemoBlocks(readFileSync(file, "utf8"));
}

const patternNames = (existsSync(PATTERN_DEMOS_DIR) ? readdirSync(PATTERN_DEMOS_DIR) : [])
  .filter((name) => name.endsWith(".demo.tsx"))
  .sort();
const patternEntries = Object.fromEntries(
  patternNames.map((name) => [
    name.replace(/\.demo\.tsx$/, ""),
    patternDemoBlocks(join(PATTERN_DEMOS_DIR, name)),
  ]),
);
const patternEntriesEn = Object.fromEntries(
  patternNames.map((name) => {
    const key = name.replace(/\.demo\.tsx$/, "");
    const enFile = join(PATTERN_DEMOS_DIR, `${key}.demo.en.tsx`);
    return [key, existsSync(enFile) ? patternDemoBlocks(enFile) : patternEntries[key]];
  }),
);
const patternNamesWithEn = patternNames
  .map((name) => name.replace(/\.demo\.tsx$/, ""))
  .filter((key) => existsSync(join(PATTERN_DEMOS_DIR, `${key}.demo.en.tsx`)));

function ownProps(name) {
  const file = join(COMPONENTS_DIR, name, `${name}.tsx`);
  try {
    const docs = parser.parse(file);
    // Toast has no root export; its provider carries the public setup props.
    const component =
      docs.find((doc) => doc.displayName === name) ??
      docs.find((doc) => doc.displayName === `${name}Provider`) ??
      docs[0];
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

const englishDemos = Object.fromEntries(
  entries.map((entry) => [entry.name, englishDemoBlocks(entry.name)]),
);
const entriesWithEn = entries.filter((entry) => englishDemos[entry.name]);

const registrySource = `// GENERATED FILE - run \`pnpm --filter @pterosaurscannotfly/docs registry\` after changing component metadata.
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

const demoMapSource = `// GENERATED FILE - run \`pnpm --filter @pterosaurscannotfly/docs registry\` after adding a component.
"use client";

import type { ComponentType } from "react";

export type DemoModule = Record<string, ComponentType>;

/** Lazy demo loaders: each component's demo module becomes its own client chunk. */
export const demoMap: Record<string, () => Promise<DemoModule>> = {
${entries
  .map(
    (entry) =>
      `  ${entry.name}: () => import("../../../packages/react/src/components/${entry.name}/${entry.name}.demo"),`,
  )
  .join("\n")}
};
`;

const demoMapEnSource = `// GENERATED FILE - run \`pnpm --filter @pterosaurscannotfly/docs registry\` after adding an English demo.
"use client";

import type { DemoModule } from "./demo-map";

/** English lazy demo loaders; LazyDemo falls back to demoMap otherwise. */
export const demoMapEn: Record<string, () => Promise<DemoModule>> = {
${entriesWithEn
  .map(
    (entry) =>
      `  ${entry.name}: () => import("../../../packages/react/src/components/${entry.name}/${entry.name}.demo.en"),`,
  )
  .join("\n")}
};
`;

const demoCodeEnSource = `// GENERATED FILE - run \`pnpm --filter @pterosaurscannotfly/docs registry\` after adding an English demo.
// English demo source when <Name>.demo.en.tsx exists; zh demo source fallback until then.
export type DemoCodeBlock = { name: string; code: string };

export const demoCodeEn: Record<string, DemoCodeBlock[]> = ${JSON.stringify(
  Object.fromEntries(entries.map((entry) => [entry.name, englishDemos[entry.name] ?? entry.demos])),
  null,
  2,
)};
`;

const patternRegistrySource = `// GENERATED FILE - run \`pnpm --filter @pterosaurscannotfly/docs registry\` after changing pattern demos.
export type PatternDemoCode = { name: string; code: string };

export const patternDemos: Record<string, PatternDemoCode[]> = ${JSON.stringify(patternEntries, null, 2)};

export function getPatternDemoCode(file: string, name: string): string {
  const demo = patternDemos[file]?.find((entry) => entry.name === name);
  if (!demo) throw new Error("missing pattern demo: " + file + "/" + name);
  return demo.code;
}
`;

const patternRegistryEnSource = `// GENERATED FILE - run \`pnpm --filter @pterosaurscannotfly/docs registry\` after adding an English pattern demo.
// English pattern demo code when <file>.demo.en.tsx exists; zh code fallback until then.
export type PatternDemoCode = { name: string; code: string };

export const patternDemosEn: Record<string, PatternDemoCode[]> = ${JSON.stringify(patternEntriesEn, null, 2)};

export function getPatternDemoCodeEn(file: string, name: string): string {
  const demo = patternDemosEn[file]?.find((entry) => entry.name === name);
  if (!demo) throw new Error("missing pattern demo: " + file + "/" + name);
  return demo.code;
}
`;

const patternKey = (name) => name.replace(/\.demo\.tsx$/, "");
const patternIdent = (key) => key.replace(/[^A-Za-z0-9_$]/g, "");
const patternDemoMapSource = `// GENERATED FILE - run \`pnpm --filter @pterosaurscannotfly/docs registry\` after adding an English pattern demo.
"use client";

import type { ComponentType } from "react";
${patternNames
  .map(
    (name) =>
      `import * as ${patternIdent(patternKey(name))}Zh from "../components/pattern-demos/${patternKey(name)}.demo";`,
  )
  .join("\n")}
${patternNamesWithEn
  .map(
    (key) =>
      `import * as ${patternIdent(key)}En from "../components/pattern-demos/${key}.demo.en";`,
  )
  .join("\n")}

export const patternDemoMap: Record<string, Record<string, ComponentType>> = {
${patternNames
  .map(
    (name) =>
      `  "${patternKey(name)}": ${patternIdent(patternKey(name))}Zh as unknown as Record<string, ComponentType>,`,
  )
  .join("\n")}
};

/** English pattern modules when present; zh modules stay as the fallback. */
export const patternDemoMapEn: Record<string, Record<string, ComponentType>> = {
${patternNames
  .map((name) => {
    const key = patternKey(name);
    const module = patternNamesWithEn.includes(key)
      ? `${patternIdent(key)}En`
      : `${patternIdent(key)}Zh`;
    return `  "${key}": ${module} as unknown as Record<string, ComponentType>,`;
  })
  .join("\n")}
};
`;

const outputs = [
  ["lib/registry.ts", registrySource],
  ["lib/demo-map.ts", demoMapSource],
  ["lib/pattern-registry.ts", patternRegistrySource],
  ["lib/demo-map.en.ts", demoMapEnSource],
  ["lib/pattern-demo-map.ts", patternDemoMapSource],
  ["content/generated/demo-code-en.ts", demoCodeEnSource],
  ["content/generated/pattern-registry-en.ts", patternRegistryEnSource],
];

if (process.argv.includes("--check")) {
  const stale = outputs.filter(([file, content]) => {
    const target = join(APP_DIR, file);
    return !existsSync(target) || readFileSync(target, "utf8") !== content;
  });
  if (stale.length > 0) {
    console.error(`registry is stale: ${stale.map(([file]) => file).join(", ")}`);
    console.error("run `pnpm --filter @pterosaurscannotfly/docs registry`");
    process.exit(1);
  }
} else {
  mkdirSync(join(APP_DIR, "lib"), { recursive: true });
  mkdirSync(join(APP_DIR, "content/generated"), { recursive: true });
  for (const [file, content] of outputs) writeFileSync(join(APP_DIR, file), content, "utf8");
}

const withProps = entries.filter((entry) => entry.props.length > 0).length;
console.log(`registry: ${entries.length} components, ${withProps} with extracted props`);
console.log(
  `registry: ${entriesWithEn.length} English demo module(s), ${patternNamesWithEn.length} English pattern demo module(s)`,
);
for (const entry of entries) {
  console.log(
    `  ${entry.slug.padEnd(14)} ${entry.category.padEnd(12)} ${entry.props.length} props`,
  );
}
