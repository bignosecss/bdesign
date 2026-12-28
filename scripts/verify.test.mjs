import assert from "node:assert/strict";
import { test } from "node:test";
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
