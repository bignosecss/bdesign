import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { registryItemSchema, registrySchema } from "shadcn/schema";
import {
  buildBaseCss,
  canonicalizeImports,
  COMPONENTS_DIR,
  convertChatCss,
  convertMdStateCss,
  deriveRegistryDependencies,
  EXPECTED_LIB_COUNT,
  EXPECTED_STYLE_NAMES,
  EXPECTED_UI_COUNT,
  extractStyleReferences,
  fingerprintRegistry,
  generateRegistry,
  LIB_DIR,
  maskModuleSpecifiers,
  normalizeCssSelector,
  normalizeCssWhitespace,
  packageRootForSpecifier,
  REPO_DIR,
  requiresChatStyles,
  resolveRelativeImport,
  slugify,
  TOKENS_PACKAGE,
  topologicalSort,
  validateRegistry,
} from "./gen-shadcn-registry.mjs";
import { findLegacyNamespace } from "../../../tools/eslint-plugin-bdesign/lib/api-shape.mjs";

const mdStateCss = readFileSync(join(REPO_DIR, "packages/react/src/md-state.css"), "utf8");
const chatCss = readFileSync(join(REPO_DIR, "packages/react/src/chat.css"), "utf8");

test("generated registry output rejects legacy namespace API (DECISIONS D48)", () => {
  const registry = generateRegistry();
  const offenders = [];
  for (const [name, content] of registry.files) {
    for (const finding of findLegacyNamespace(content)) {
      offenders.push(`${name}:${finding.line}: ${finding.token}`);
    }
  }
  assert.deepEqual(offenders, []);
  assert.ok(
    findLegacyNamespace("<Dialog.Trigger render={<Button />} />").some(
      (finding) => finding.token === "Dialog.Trigger" && finding.replacement === "DialogTrigger",
    ),
  );
  assert.ok(
    findLegacyNamespace('"parts": { "Toast.useToast": "x" }').some(
      (finding) => finding.token === "Toast.useToast" && finding.replacement === "useToast",
    ),
  );
});

test("slugify matches the shared component kebab-case rule", () => {
  assert.equal(slugify("Questionnaire"), "questionnaire");
  assert.equal(slugify("ToolCall"), "tool-call");
  assert.equal(slugify("StreamingText"), "streaming-text");
  assert.equal(slugify("IconButton"), "icon-button");
  assert.equal(slugify("HoverCard"), "hover-card");
  assert.equal(slugify("Text"), "text");
});

test("resolveRelativeImport resolves component and lib imports and rejects unknown targets", () => {
  const inputFile = join(COMPONENTS_DIR, "Input", "Input.tsx");
  assert.deepEqual(
    {
      ...resolveRelativeImport(inputFile, "../Field/Field"),
      resolvedFile: undefined,
    },
    {
      canonical: "@/components/ui/field",
      itemName: "field",
      relativePath: "components/Field/Field.tsx",
      resolvedFile: undefined,
    },
  );

  const chatSharedFile = join(LIB_DIR, "chat-shared.tsx");
  assert.deepEqual(
    {
      ...resolveRelativeImport(chatSharedFile, "./cn"),
      resolvedFile: undefined,
    },
    {
      canonical: "@/lib/cn",
      itemName: "cn",
      relativePath: "lib/cn.ts",
      resolvedFile: undefined,
    },
  );

  assert.throws(
    () => resolveRelativeImport(inputFile, "../Missing/Missing"),
    /Cannot resolve relative import "\.\.\/Missing\/Missing" from components\/Input\/Input\.tsx/,
  );
  assert.throws(
    () =>
      resolveRelativeImport(join(COMPONENTS_DIR, "Button", "Button.tsx"), "../Button/Button.demo"),
    /Unsupported relative import target/,
  );
});

test("canonicalizeImports only rewrites relative module specifier strings", () => {
  const sourceFile = join(COMPONENTS_DIR, "Button", "Button.tsx");
  const source = `"use client";

// Keep this comment and its "./relative-looking" text.
import { cva } from 'class-variance-authority';
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Dot } from '../Dot/Dot';
import type { ButtonProps } from "../Button/index";
export type { Variant } from "../../lib/cn";
export { clsx } from "clsx";
const lazy = () => import("../../lib/chat-shared");
export const value = cva("md-state", { variants: {} as Record<string, ReactNode> });
`;
  const result = canonicalizeImports(source, sourceFile);
  assert.ok(result.content.startsWith('"use client";'));
  assert.ok(result.content.includes('// Keep this comment and its "./relative-looking" text.'));
  assert.ok(result.content.includes(`from 'class-variance-authority'`));
  assert.ok(result.content.includes('from "react"'));
  assert.ok(result.content.includes('from "@/lib/cn"'));
  assert.ok(result.content.includes('from "@/components/ui/dot"'));
  assert.ok(result.content.includes('from "@/components/ui/button"'));
  assert.ok(result.content.includes('import("@/lib/chat-shared")'));
  assert.ok(result.content.includes('export { clsx } from "clsx"'));
  assert.deepEqual(result.localDependencies, ["button", "chat-shared", "cn", "dot"]);
  assert.deepEqual(result.dependencies, ["class-variance-authority", "clsx"]);
  assert.equal(
    maskModuleSpecifiers(source, sourceFile),
    maskModuleSpecifiers(result.content, sourceFile),
  );
});

test("canonicalizeImports fails on an unknown relative import", () => {
  const sourceFile = join(COMPONENTS_DIR, "Button", "Button.tsx");
  assert.throws(
    () => canonicalizeImports('import value from "./missing";\n', sourceFile),
    /Cannot resolve relative import "\.\/missing"/,
  );
  assert.throws(
    () => canonicalizeImports('import value from "@/registry/button";\n', sourceFile),
    /Unsupported internal alias import/,
  );
});

test("package roots, style references, registry dependencies, and cycles are derived", () => {
  assert.equal(packageRootForSpecifier("@base-ui/react/dialog"), "@base-ui/react");
  assert.equal(packageRootForSpecifier("@base-ui/react/use-render"), "@base-ui/react");
  assert.equal(
    packageRootForSpecifier("@pterosaurscannotfly/bdesign/tailwind.css"),
    TOKENS_PACKAGE,
  );
  assert.equal(packageRootForSpecifier("clsx"), "clsx");
  assert.equal(packageRootForSpecifier("react/jsx-runtime"), "react");
  assert.equal(packageRootForSpecifier("@/lib/cn"), null);
  assert.equal(packageRootForSpecifier("./cn"), null);

  const references = extractStyleReferences(
    'class="md-state bds-chat-shimmer-text animate-chat-shimmer"',
  );
  assert.deepEqual(references, {
    usesMdState: true,
    chatSelectors: ["bds-chat-shimmer-text"],
    chatAnimations: ["animate-chat-shimmer"],
  });
  assert.equal(requiresChatStyles('class="md-state"'), false);
  assert.equal(requiresChatStyles('class="animate-chat-spin"'), true);
  assert.equal(requiresChatStyles('class="bds-chat-shimmer-text"'), true);
  assert.equal(requiresChatStyles('class="rounded-full"'), false);

  assert.deepEqual(deriveRegistryDependencies("button", "registry:ui", '"md-state"', ["cn"]), [
    "@bdesign/base",
    "@bdesign/cn",
  ]);
  assert.deepEqual(
    deriveRegistryDependencies(
      "message",
      "registry:ui",
      '"bds-chat-shimmer-text animate-chat-shimmer"',
      ["button"],
    ),
    ["@bdesign/base", "@bdesign/button", "@bdesign/chat-styles"],
  );
  assert.deepEqual(deriveRegistryDependencies("cn", "registry:lib", 'from "clsx"', []), []);
  assert.deepEqual(
    deriveRegistryDependencies("chat-shared", "registry:lib", "animate-chat-spin", ["dot", "cn"]),
    ["@bdesign/chat-styles", "@bdesign/cn", "@bdesign/dot"],
  );
  assert.throws(
    () => deriveRegistryDependencies("dot", "registry:lib", "", ["dot"]),
    /depends on itself/,
  );

  const order = topologicalSort([
    { name: "base", registryDependencies: [] },
    { name: "chat-styles", registryDependencies: ["@bdesign/base"] },
    { name: "dot", registryDependencies: [] },
    {
      name: "chat-shared",
      registryDependencies: ["@bdesign/chat-styles", "@bdesign/dot"],
    },
  ]);
  assert.ok(order.indexOf("base") < order.indexOf("chat-styles"));
  assert.ok(order.indexOf("chat-styles") < order.indexOf("chat-shared"));
  assert.ok(order.indexOf("dot") < order.indexOf("chat-shared"));
  assert.throws(
    () =>
      topologicalSort([
        { name: "a", registryDependencies: ["@bdesign/b"] },
        { name: "b", registryDependencies: ["@bdesign/a"] },
      ]),
    /cycle/,
  );
});

test("md-state.css converts via PostCSS into the base style CSS object", () => {
  const css = convertMdStateCss(mdStateCss);
  const layer = css["@layer components"];
  assert.ok(layer);
  assert.deepEqual(layer[".md-state"], { position: "relative", isolation: "isolate" });
  assert.deepEqual(layer['.md-state:disabled::after, .md-state[aria-disabled="true"]::after'], {
    display: "none",
  });
  assert.deepEqual(layer["@media (prefers-reduced-motion: reduce)"], {
    ".md-state::after": { transition: "none" },
  });

  const base = buildBaseCss(mdStateCss);
  assert.deepEqual(Object.keys(base).slice(0, 2), [
    `@import "${TOKENS_PACKAGE}/tailwind.css"`,
    `@import "${TOKENS_PACKAGE}/styles.css"`,
  ]);
  assert.deepEqual(base[`@import "${TOKENS_PACKAGE}/tailwind.css"`], {});
  assert.deepEqual(base[`@import "${TOKENS_PACKAGE}/styles.css"`], {});
  assert.deepEqual(base["@layer components"], layer);
  assert.deepEqual(convertMdStateCss(mdStateCss), css);
});

test("chat.css converts via PostCSS into theme variables and registry CSS", () => {
  const converted = convertChatCss(chatCss);
  assert.equal(Object.keys(converted.theme).length, 12);
  assert.equal(
    converted.theme["animate-chat-shimmer"],
    "chat-shimmer var(--motion-shimmer-duration) var(--motion-shimmer-timing-function) infinite",
  );
  assert.equal(
    converted.theme["animate-chat-blur-in"],
    "chat-blur-in var(--motion-blur-in-duration) var(--motion-blur-in-timing-function) both",
  );
  assert.ok(!Object.keys(converted.theme).some((key) => key.startsWith("--")));

  assert.deepEqual(converted.css["@keyframes chat-shimmer"], {
    from: { "background-position": "calc(-1 * var(--bds-chat-shimmer-band, 4.5rem)) 0, 0 0" },
    to: { "background-position": "calc(100% + var(--bds-chat-shimmer-band, 4.5rem)) 0, 0 0" },
  });
  assert.deepEqual(converted.css["@keyframes chat-blur-in"], {
    from: { opacity: "0", filter: "blur(4px)" },
    to: { opacity: "1", filter: "blur(0)" },
  });
  assert.ok(converted.css["@keyframes chat-spin"]);
  const layer = converted.css["@layer components"];
  assert.deepEqual(layer[".bds-chat-skeleton-surface"], {
    "background-image":
      "linear-gradient( 90deg, var(--surface-raised) 42%, var(--surface-muted) 50%, var(--surface-raised) 58% )",
    "background-size": "300% 100%",
  });
  const reducedMotion = converted.css["@media (prefers-reduced-motion: reduce)"];
  assert.ok(reducedMotion[".bds-chat-shimmer-text"]);
  assert.equal(
    reducedMotion["::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*)"]
      .animation,
    "none !important",
  );
  assert.ok(converted.css["@media (forced-colors: active)"][".bds-chat-shimmer-text"]);
  assert.deepEqual(convertChatCss(chatCss), converted);
  assert.equal(normalizeCssSelector("  .a,\n  .b  "), ".a, .b");
  assert.equal(normalizeCssWhitespace(" a\n   b "), "a b");
});

test("generateRegistry is deterministic, schema-valid, and passes all invariants", () => {
  const first = generateRegistry();
  const second = generateRegistry();
  assert.deepEqual(validateRegistry(first), []);
  assert.equal(fingerprintRegistry(first), fingerprintRegistry(second));
  assert.equal(first.files.size, 68);
  assert.ok(first.files.has("registry.json"));
  for (const [name, content] of first.files) {
    assert.ok(content.endsWith("\n"), `${name} must end with a newline`);
  }

  assert.equal(first.items.length, 67);
  assert.equal(first.items.filter((item) => item.type === "registry:ui").length, EXPECTED_UI_COUNT);
  assert.equal(
    first.items.filter((item) => item.type === "registry:lib").length,
    EXPECTED_LIB_COUNT,
  );
  assert.deepEqual(
    first.items
      .filter((item) => item.type === "registry:lib")
      .map((item) => item.name)
      .sort(),
    [
      "chat-shared",
      "cn",
      "copy-button",
      "highlight",
      "mermaid-diagram",
      "streaming-blur",
      "streaming-markdown",
    ],
  );
  assert.deepEqual(
    first.items
      .filter((item) => item.type === "registry:style")
      .map((item) => item.name)
      .sort(),
    [...EXPECTED_STYLE_NAMES].sort(),
  );
  assert.equal(first.catalog.homepage, "https://bdesign.bignose.xyz");
  assert.equal(first.catalog.items.length, 67);
  assert.ok(registrySchema.safeParse(first.catalog).success);
  for (const item of first.items) {
    assert.ok(registryItemSchema.safeParse(item).success, item.name);
  }

  const byName = new Map(first.items.map((item) => [item.name, item]));
  const base = byName.get("base");
  assert.deepEqual(base.dependencies, [TOKENS_PACKAGE]);
  assert.equal(base.registryDependencies, undefined);
  assert.equal(base.files, undefined);
  assert.ok(base.css[`@import "${TOKENS_PACKAGE}/tailwind.css"`]);
  assert.ok(base.css[`@import "${TOKENS_PACKAGE}/styles.css"`]);

  const chatStyles = byName.get("chat-styles");
  assert.deepEqual(chatStyles.registryDependencies, ["@bdesign/base"]);
  assert.equal(chatStyles.files, undefined);
  assert.equal(
    chatStyles.cssVars.theme["animate-chat-shimmer"],
    "chat-shimmer var(--motion-shimmer-duration) var(--motion-shimmer-timing-function) infinite",
  );

  const button = byName.get("button");
  assert.deepEqual(button.registryDependencies, ["@bdesign/base", "@bdesign/cn"]);
  assert.ok(!button.registryDependencies.includes("@bdesign/chat-styles"));
  assert.ok(!byName.get("icon-button").registryDependencies.includes("@bdesign/chat-styles"));
  assert.deepEqual(button.dependencies, ["@base-ui/react", "class-variance-authority"]);
  assert.equal(button.files.length, 1);
  assert.equal(button.files[0].path, "components/ui/button.tsx");
  assert.equal(button.files[0].target, "@ui/button.tsx");
  assert.ok(button.files[0].content.startsWith('"use client";'));
  assert.ok(button.files[0].content.includes('from "@base-ui/react/use-render"'));
  assert.ok(button.files[0].content.includes('from "@/lib/cn"'));
  assert.ok(!button.files[0].content.includes("../../lib/"));
  assert.equal(button.description, "Triggers an action; use a link for navigation.");
  assert.deepEqual(button.categories, ["actions"]);
  assert.equal(button.docs, undefined);
  assert.equal(button.meta.links.docs, "https://bdesign.bignose.xyz/docs/components/button/");
  assert.equal(button.meta.since, "0.1.0");
  assert.equal(button.meta.status, "stable");
  assert.deepEqual(button.meta.defaults, { variant: "filled", size: "md" });
  assert.deepEqual(button.meta.variants, ["filled", "tonal", "text", "outlined", "ghost"]);
  assert.deepEqual(button.meta.sizes, ["xs", "sm", "md", "lg"]);
  assert.ok(button.meta.whenNotToUse.length > 0);

  const card = byName.get("card");
  assert.deepEqual(card.meta.variants, undefined);
  assert.deepEqual(card.meta.sizes, undefined);
  assert.deepEqual(card.meta.defaults, undefined);
  assert.deepEqual(card.categories, ["content"]);

  for (const item of first.items.filter((entry) => entry.type === "registry:ui")) {
    assert.ok([...item.description].length <= 80, `${item.name} description exceeds 80`);
    assert.equal(item.categories.length, 1);
    assert.match(item.categories[0], /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(item.meta.links.docs.endsWith(`/docs/components/${item.name}/`));
    assert.equal(item.docs, undefined);
  }

  assert.ok(byName.get("message").registryDependencies.includes("@bdesign/chat-styles"));
  assert.ok(byName.get("skeleton").registryDependencies.includes("@bdesign/chat-styles"));

  const chatShared = byName.get("chat-shared");
  assert.deepEqual(chatShared.registryDependencies, ["@bdesign/chat-styles", "@bdesign/cn"]);
  assert.equal(chatShared.files[0].target, "@lib/chat-shared.tsx");
  assert.ok(chatShared.files[0].content.startsWith('"use client";'));

  const cn = byName.get("cn");
  assert.deepEqual(cn.dependencies, ["clsx", "tailwind-merge"]);
  assert.equal(cn.registryDependencies, undefined);
});
