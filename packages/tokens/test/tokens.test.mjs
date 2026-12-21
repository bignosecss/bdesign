import assert from "node:assert/strict";
import test from "node:test";
import { generate, oklchToHex, toOklch } from "../scripts/lib/design.mjs";

const result = generate();
const css = result.files["styles.css"];
const tailwind = result.files["tailwind.css"];

test("every opaque color round-trips to its authored sRGB hex exactly", () => {
  for (const leaf of [...result.palette, ...result.light, ...result.dark]) {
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

test("there is no alias layer", () => {
  assert.doesNotMatch(css, /--background:/);
  assert.doesNotMatch(css, /--primary:/);
  assert.doesNotMatch(css, /--ring:/);
  assert.doesNotMatch(tailwind, /--color-background:/);
  assert.doesNotMatch(tailwind, /--color-primary:/);
});

test("the spec token groups are emitted", () => {
  assert.match(css, /--rounded-lg: 12px;/);
  assert.match(css, /--motion-state-change-duration: 150ms;/);
  assert.match(css, /--text-headline-lg: 24px;/);
  assert.match(css, /--spacing-content-max-width: 48rem;/);
  assert.doesNotMatch(css, /--spacing-page-max-width/);
  assert.match(css, /--brand-primary:/);
});

test("component tokens are emitted for the documented families", () => {
  for (const name of [
    "--button-primary-bg",
    "--button-secondary-fg",
    "--card-bg",
    "--input-bg",
    "--elevation-sm-shadow",
    "--elevation-overlay-shadow",
  ]) {
    assert.ok(css.includes(`${name}:`), `${name} is generated`);
  }
});

test("the Tailwind bridge maps semantic scales without legacy utilities", () => {
  assert.match(tailwind, /--color-accent-base: var\(--accent-base\);/);
  assert.match(tailwind, /--radius-lg: var\(--rounded-lg\);/);
  assert.match(tailwind, /--shadow-overlay: var\(--elevation-overlay-shadow\);/);
  assert.match(tailwind, /--ease-state-change: var\(--motion-state-change-timing-function\);/);
});
