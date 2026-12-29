import assert from "node:assert/strict";
import { test } from "node:test";
import { scanRepo, scanSource } from "./check-copy-contract.mjs";

test("the repository satisfies the copy contract", () => {
  const result = scanRepo();
  assert.ok(result.scanned > 100, `expected a broad scan, got ${result.scanned}`);
  assert.deepEqual(result.errors, []);
});

test("clipboard writes are only allowed in the shared core", () => {
  const errors = scanSource(
    "apps/docs/components/lone-copy.tsx",
    `export function Lone() {\n  const run = () => navigator.clipboard.writeText("x");\n  return <button type="button" onClick={run}>Copy</button>;\n}\n`,
  );
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /copy-button\.tsx/);
  assert.equal(errors[0].line, 2);

  const core = scanSource(
    "packages/react/src/lib/copy-button.tsx",
    `export async function copyText(text: string) {\n  await navigator.clipboard.writeText(text);\n}\n`,
  );
  assert.deepEqual(core, []);
});

test("deprecated copy execCommand is rejected outside the shared core", () => {
  const errors = scanSource(
    "packages/react/src/components/Bad/Bad.tsx",
    `export function Bad() {\n  return <button type="button" onClick={() => document.execCommand("copy")}>Copy</button>;\n}\n`,
  );
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /execCommand/);
});

test("compact and page-level copy markup both require the shared core", () => {
  const errors = scanSource(
    "apps/docs/components/lone-copy.tsx",
    `export function Lone() {\n  return <button data-copy-state="idle" data-copy-size="compact">Copy</button>;\n}\n`,
  );
  assert.equal(errors.length, 2);
  assert.ok(errors.every((error) => /copy-button\.tsx/.test(error.message)));
});

test("page-level Button copy controls cannot hand-build copy state outside the core", () => {
  const errors = scanSource(
    "apps/docs/components/page-copy.tsx",
    `import { useCopyState } from "@/lib/use-copy";\nimport { Button } from "@bdesign-react/Button";\nexport function PageCopy() {\n  const { state } = useCopyState();\n  return <Button data-copy-state={state} data-copy-size="button">Copy page</Button>;\n}\n`,
  );
  assert.equal(errors.length, 2);
  assert.ok(errors.every((error) => /copy-button\.tsx/.test(error.message)));
});
