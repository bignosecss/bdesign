import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import eslintConfig from "../eslint.config.mjs";
import plugin from "../tools/eslint-plugin-bdesign/index.mjs";
import { planFast } from "./verify.mjs";

test("planFast maps changed paths to the documented package/rule groups", () => {
  const plan = planFast([
    "DESIGN.md",
    "packages/tokens/scripts/build.mjs",
    "packages/react/src/components/Button/Button.tsx",
    "apps/docs/content/en/home.json",
    "scripts/check-context.mjs",
    ".githooks/pre-commit",
    "tools/eslint-plugin-bdesign/index.mjs",
    "README.md",
  ]);

  assert.deepEqual(
    plan.map((group) => group.id),
    ["tokens", "react", "docs", "gates", "static"],
  );
  assert.deepEqual(plan[0].files, ["DESIGN.md", "packages/tokens/scripts/build.mjs"]);
  assert.ok(plan[0].commands.some((step) => step.label === "pnpm lint:design"));
  assert.ok(
    plan[0].commands.some(
      (step) => step.label === "pnpm --filter @pterosaurscannotfly/bdesign run check",
    ),
  );
  assert.ok(
    plan[1].commands.some(
      (step) => step.label === "pnpm --filter @pterosaurscannotfly/bdesign-react run test",
    ),
  );
  assert.ok(
    plan[2].commands.some(
      (step) => step.label === "pnpm --filter @pterosaurscannotfly/docs run check",
    ),
  );
  assert.ok(
    plan[2].commands.some(
      (step) => step.label === "pnpm --filter @pterosaurscannotfly/docs run test:registry",
    ),
  );
  assert.ok(
    plan[2].commands.some(
      (step) => step.label === "pnpm --filter @pterosaurscannotfly/docs run test:search",
    ),
  );
  assert.ok(
    plan[3].commands.some((step) => step.argv.includes("scripts/check-copy-contract.test.mjs")),
  );
  assert.ok(plan[3].commands.some((step) => step.label === "pnpm lint"));
  assert.ok(plan[3].commands.some((step) => step.label === "pnpm check"));
  assert.ok(plan[4].commands.some((step) => step.label === "pnpm check"));
});

test("planFast omits DESIGN.md-only lint:design and full lint when their paths are untouched", () => {
  const [tokens] = planFast(["packages/tokens/test/roundtrip.test.mjs"]);
  assert.ok(!tokens.commands.some((step) => step.label === "pnpm lint:design"));

  const [gates] = planFast(["scripts/check-context.mjs"]);
  assert.ok(!gates.commands.some((step) => step.label === "pnpm lint"));

  const [tools] = planFast(["tools/eslint-plugin-bdesign/index.mjs"]);
  assert.ok(tools.commands.some((step) => step.label === "pnpm lint"));

  assert.deepEqual(planFast([]), []);
});

test("flat config enables every bdesign plugin rule and verification docs map each one", () => {
  const pluginRules = Object.keys(plugin.rules).sort();
  const configs = (Array.isArray(eslintConfig) ? eslintConfig : [eslintConfig]).filter(Boolean);
  const active = configs.filter((config) => config.plugins?.bdesign);
  assert.equal(
    active.length,
    1,
    "exactly one flat config layer should register the bdesign plugin",
  );
  const configured = Object.keys(active[0].rules ?? {})
    .filter((rule) => rule.startsWith("bdesign/"))
    .sort();
  assert.deepEqual(
    configured,
    pluginRules.map((rule) => `bdesign/${rule}`),
  );
  for (const rule of pluginRules) {
    assert.equal(active[0].rules[`bdesign/${rule}`], "error");
  }
  const docs = readFileSync(new URL("../docs/verification.md", import.meta.url), "utf8");
  for (const rule of pluginRules) {
    const escaped = rule.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(
      docs,
      new RegExp("^\\| `" + escaped + "`", "m"),
      `docs/verification.md is missing rule row for ${rule}`,
    );
  }
});

test("pre-commit hook is executable and delegates staged files to verify:edit", () => {
  const hook = new URL("../.githooks/pre-commit", import.meta.url);
  assert.ok(statSync(hook).mode & 0o111, "pre-commit hook must be executable");
  const source = readFileSync(hook, "utf8");
  assert.match(source, /scripts\/verify\.mjs edit --staged/);
});

test("T1 react plans check English demos and component coverage", () => {
  const react = planFast(["packages/react/src/components/Button/Button.tsx"]).find(
    (group) => group.id === "react",
  );
  assert.ok(
    react.commands.some(
      (step) => step.label === "pnpm --filter @pterosaurscannotfly/docs run check:translations",
    ),
  );
  assert.ok(react.commands.some((step) => step.label === "pnpm check:context"));
});

test("T1 docs and template plans run the README/template context gate", () => {
  const docs = planFast(["apps/docs/content/en/templates.json"]).find(
    (group) => group.id === "docs",
  );
  assert.ok(docs.commands.some((step) => step.label === "pnpm check:context"));
  const templates = planFast(["templates/ai-chat/src/app.tsx"]).find(
    (group) => group.id === "templates",
  );
  assert.ok(templates.commands.some((step) => step.label === "pnpm check:context"));
  const buildIndex = templates.commands.findIndex(
    (step) => step.label === "pnpm --filter @pterosaurscannotfly/bdesign-react run build",
  );
  const checkIndex = templates.commands.findIndex(
    (step) => step.label === "pnpm --filter @pterosaurscannotfly/template-ai-chat run check",
  );
  assert.ok(buildIndex >= 0 && buildIndex < checkIndex);
});
