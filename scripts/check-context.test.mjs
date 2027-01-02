import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import {
  cssTypographyOffences,
  exportedValueNames,
  namedImportsFromModule,
  rawTypographyOffences,
  sourceRuleOffences,
  stalePackageOffences,
} from "./check-context.mjs";

test("raw typography utility scan covers CSS utility tokens such as @apply", () => {
  const css = `/* text-sm in a comment is ignored */
  .card {
    @apply text-lg font-semibold leading-7 tracking-tight;
  }
  .ok {
    @apply text-body-md text-content-primary/80 font-mono;
  }`;
  const offences = rawTypographyOffences("fixture.css", css);
  const tokens = offences.map((line) => line.match(/raw typography utility "([^"]+)"/)[1]).sort();
  assert.deepEqual(tokens, ["font-semibold", "leading-7", "text-lg", "tracking-tight"]);
});

test("CSS comment stripping keeps // URLs intact and masks quoted utility-like strings", () => {
  const css = `.hero {
  background: url(//cdn.example.com/file.png); @apply text-sm;
  content: "text-sm";
  /* @apply font-bold; */
}`;
  const offences = rawTypographyOffences("fixture.css", css);
  const tokens = offences.map((line) => line.match(/raw typography utility "([^"]+)"/)[1]);
  assert.deepEqual(tokens, ["text-sm"]);
  assert.ok(offences[0].startsWith("fixture.css:2:"));
});

test("CSS typography declaration scan flags literal values and allows vars and CSS-wide keywords", () => {
  const css = `@media (min-width: 1px) {
  .card,
  a:hover {
    font-family: Inter, sans-serif;
    font: 700 14px/1.5 sans-serif;
    font-size: 14px;
    line-height: 20px !important;
    letter-spacing: 0.02em;
    font-weight: 600;
  }
}

.bd-emphasis {
  font-weight: var(--text-label-sm--font-weight);
}
:where(h1, h2) .bd-emphasis {
  font-weight: inherit;
}
@theme {
  --font-size: 14px;
  --font-sans: "Inter", sans-serif;
}
.allowed {
  font-family: var(--font-sans);
  font-size: var(--text-body-md);
  line-height: var(--text-body-md--line-height);
  letter-spacing: var(--text-body-md--letter-spacing);
  font-weight: initial;
  font: unset;
}
.keywords {
  font-size: revert;
  font-weight: revert-layer;
}
@keyframes fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
/* font-weight: 700 is ignored in comments */
/* multiline comment
   font-size: 12px;
*/`;

  const offences = cssTypographyOffences("fixture.css", css);
  assert.deepEqual(
    offences.map((line) => line.match(/raw typography declaration "([^"]+)"/)[1]),
    [
      "font-family: Inter, sans-serif",
      "font: 700 14px/1.5 sans-serif",
      "font-size: 14px",
      "line-height: 20px !important",
      "letter-spacing: 0.02em",
      "font-weight: 600",
    ],
  );
  assert.ok(offences[0].startsWith("fixture.css:4:"));
  assert.ok(offences[2].startsWith("fixture.css:6:"));
});

test("CSS source rules keep the primitive, transition and typography checks for .css files", () => {
  const css = `.card {
  @apply bg-primitive-base transition-[opacity,transform] text-sm;
}`;
  const errors = sourceRuleOffences("apps/docs/app/globals.css", css);
  assert.match(errors.join("\n"), /primitive utility "bg-primitive-"/);
  assert.match(errors.join("\n"), /"transition-\[opacity,transform\]" transitions transform/);
  assert.match(errors.join("\n"), /raw typography utility "text-sm"/);
  assert.deepEqual(sourceRuleOffences("scripts/fixture.tsx", css), []);
  assert.deepEqual(sourceRuleOffences("apps/docs/app/ok.css", ".ok { @apply text-body-md; }"), []);
});

test("stale package scan flags old scopes in active docs and skips history", () => {
  const active = stalePackageOffences(
    "README.md",
    "pnpm add @pterosaurscannotfly/bdesign-react\npnpm add @bdesign/react",
  );
  assert.equal(active.length, 2);
  assert.match(active[0], /README\.md: stale package name "@pterosaurscannotfly\/bdesign-react"/);
  assert.match(active[1], /README\.md: stale package name "@bdesign\/react"/);
  assert.deepEqual(
    stalePackageOffences("DECISIONS.md", "@pterosaurscannotfly/bdesign @bdesign/react"),
    [],
  );
  assert.deepEqual(
    stalePackageOffences(
      "README.md",
      "pnpm dlx shadcn@latest add @bdesign/button\npnpm add bdesign-react",
    ),
    [],
  );
  assert.deepEqual(stalePackageOffences("scripts/fixture.ts", "@bdesign/react"), []);
});

test("check-context CLI passes on the repository", () => {
  const result = spawnSync(
    process.execPath,
    [new URL("./check-context.mjs", import.meta.url).pathname],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /context check passed:/);
});

test("component export mapping reads declarations and re-exports but skips type-only names", () => {
  const source = `
export function Card() {}
export const CardHeader = () => null;
export { CardTitle, type CardProps, CardFooter as Footer } from "./Card";
export type { CardVariant };
`;
  assert.deepEqual([...exportedValueNames(source)].sort(), [
    "Card",
    "CardHeader",
    "CardTitle",
    "Footer",
  ]);
});

test("template import mapping keeps value imports and ignores type-only specifiers", () => {
  const source = `
import { Chat, type ChatMessage, IconButton as Action } from "bdesign-react";
import type { WorkLogStatus } from "bdesign-react";
import {
  type PromptInputAttachment,
  Tooltip,
  TooltipTrigger,
} from "bdesign-react";
`;
  assert.deepEqual([...namedImportsFromModule(source, "bdesign-react")].sort(), [
    "Chat",
    "IconButton",
    "Tooltip",
    "TooltipTrigger",
  ]);
});
