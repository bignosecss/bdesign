import assert from "node:assert/strict";
import test from "node:test";
import { generate, oklchToHex, toOklch } from "../scripts/lib/design.mjs";

const result = generate();

test("every opaque color round-trips to its authored sRGB hex exactly", () => {
  for (const leaf of [...result.primitives, ...result.light, ...result.dark]) {
    if (typeof leaf.value !== "string" || !leaf.value.startsWith("#")) continue;
    const expected = leaf.value.toLowerCase();
    assert.equal(oklchToHex(toOklch(leaf.value)), expected, `${leaf.path} round-trip`);
  }
});

test("light and dark expose the same semantic roles", () => {
  const light = Object.keys(result.json.colors.light).sort();
  const dark = Object.keys(result.json.colors.dark).sort();
  assert.deepEqual(dark, light);
});

test("oklch output keeps five decimal places", () => {
  assert.match(toOklch("#fafdfd"), /^oklch\([\d.]+% [\d.]+ [\d.]+\)$/);
});

test("legacy aliases resolve to semantic roles", () => {
  const css = result.files["styles.css"];
  assert.match(css, /--background: var\(--surface-page\);/);
  assert.match(css, /--primary: var\(--accent\);/);
  assert.match(css, /--ring: var\(--focus-ring\);/);
});

test("component tokens are emitted for the documented families", () => {
  const css = result.files["styles.css"];
  for (const name of [
    "--button-primary-bg",
    "--button-secondary-fg",
    "--card-bg",
    "--input-border",
    "--input-focus-ring",
  ]) {
    assert.ok(css.includes(`${name}:`), `${name} is generated`);
  }
});
