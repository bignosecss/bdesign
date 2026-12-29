import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { validateComponentMeta } from "./meta-schema.mjs";

const HERE = new URL(".", import.meta.url).pathname;
const schema = JSON.parse(readFileSync(join(HERE, "meta.schema.json"), "utf8"));

const validMeta = {
  name: "Demo",
  category: "Actions",
  status: "stable",
  since: "0.1.0",
  description: "演示组件。",
  whenToUse: "需要演示时。",
  whenNotToUse: [{ case: "只是文字", useInstead: "Text" }],
  variants: {},
  limits: { labelChars: 12 },
  aliases: [],
  replaces: [],
  example: "<Demo />",
  tokens: ["--content-primary"],
};

test("accepts a valid component meta", () => {
  assert.deepEqual(validateComponentMeta(validMeta, schema), []);
});

test("reports missing and unexpected fields with JSON paths", () => {
  const withoutDescription = { ...validMeta };
  delete withoutDescription.description;
  assert.deepEqual(validateComponentMeta(withoutDescription, schema), [
    "description: missing required field",
  ]);
  assert.deepEqual(validateComponentMeta({ ...validMeta, extra: true }, schema), [
    "extra: unexpected field",
  ]);
  assert.deepEqual(validateComponentMeta({ ...validMeta, whenNotToUse: [{}] }, schema), [
    "whenNotToUse[0].case: missing required field",
    "whenNotToUse[0].useInstead: missing required field",
  ]);
});

test("reports type, pattern, enum and map value errors", () => {
  assert.deepEqual(
    validateComponentMeta({ ...validMeta, whenNotToUse: [{ case: 1, useInstead: "x" }] }, schema),
    ["whenNotToUse[0].case: expected string, got number"],
  );
  assert.deepEqual(validateComponentMeta({ ...validMeta, tokens: [] }, schema), [
    "tokens: must contain at least 1 item(s), got 0",
  ]);
  assert.deepEqual(validateComponentMeta({ ...validMeta, name: "demo" }, schema), [
    "name: must match ^[A-Z][A-Za-z0-9]*$",
  ]);
  assert.deepEqual(validateComponentMeta({ ...validMeta, category: "Widgets" }, schema), [
    'category: must be one of "Typography", "Actions", "Forms", "Content", "Conversation", "Navigation", "Overlays", "Feedback"; got "Widgets"',
  ]);
  assert.deepEqual(validateComponentMeta({ ...validMeta, variants: { filled: 7 } }, schema), [
    "variants.filled: expected string, got number",
  ]);
  assert.deepEqual(validateComponentMeta({ ...validMeta, variants: "filled" }, schema), [
    "variants: expected object, got string",
  ]);
  assert.deepEqual(validateComponentMeta({ ...validMeta, limits: {} }, schema), [
    "limits: must contain at least 1 field(s), got 0",
  ]);
  assert.deepEqual(
    validateComponentMeta({ ...validMeta, limits: { nested: { h1: 1 } } }, schema),
    [],
  );
});

test("every component meta.json validates", () => {
  const componentsDir = join(HERE, "..", "src", "components");
  for (const dir of readdirSync(componentsDir)) {
    if (!/^[A-Z]/.test(dir)) continue;
    const meta = JSON.parse(readFileSync(join(componentsDir, dir, `${dir}.meta.json`), "utf8"));
    assert.deepEqual(validateComponentMeta(meta, schema), [], dir);
  }
});
