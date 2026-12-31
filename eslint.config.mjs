import js from "@eslint/js";
import tseslint from "typescript-eslint";
import bdesign from "./tools/eslint-plugin-bdesign/index.mjs";

const SCANNED_TS = [
  "packages/react/src/**/*.ts",
  "packages/react/src/**/*.tsx",
  "apps/docs/app/**/*.ts",
  "apps/docs/app/**/*.tsx",
  "apps/docs/components/**/*.ts",
  "apps/docs/components/**/*.tsx",
  "apps/docs/lib/**/*.ts",
  "apps/docs/lib/**/*.tsx",
  "templates/*/src/**/*.ts",
  "templates/*/src/**/*.tsx",
];
const GENERATED_DOCS = [
  "apps/docs/lib/registry.ts",
  "apps/docs/lib/demo-map.ts",
  "apps/docs/lib/demo-map.en.ts",
  "apps/docs/lib/pattern-registry.ts",
  "apps/docs/lib/pattern-demo-map.ts",
];
const BDESIGN_RULES = {
  "bdesign/ai-streaming": "error",
  "bdesign/composer-lane": "error",
  "bdesign/control-shape": "error",
  "bdesign/demo-preview-slot": "error",
  "bdesign/no-legacy-namespace-api": "error",
  "bdesign/no-primitive-utility": "error",
  "bdesign/no-raw-color": "error",
  "bdesign/no-raw-typography": "error",
  "bdesign/no-style-props": "error",
  "bdesign/reduced-motion": "error",
  "bdesign/transition-property": "error",
};

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/out/**",
      "**/coverage/**",
      "**/playwright-report/**",
      "**/test-results/**",
      "**/.agents/**",
      "**/.claude/skills/**",
      "packages/tokens/src/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.mjs"],
    languageOptions: {
      globals: {
        console: "readonly",
        process: "readonly",
        URL: "readonly",
        fetch: "readonly",
        AbortSignal: "readonly",
      },
    },
  },
  {
    files: SCANNED_TS,
    plugins: { bdesign },
    rules: BDESIGN_RULES,
  },
  {
    files: GENERATED_DOCS,
    rules: Object.fromEntries(Object.keys(BDESIGN_RULES).map((rule) => [rule, "off"])),
  },
);
