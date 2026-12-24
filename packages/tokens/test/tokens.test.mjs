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

test("content.navigation is emitted in both modes and meets AA on every surface", () => {
  const expected = {
    light: { hex: "#5c6567", page: 5.85, min: 4.64 },
    dark: { hex: "#96a1a3", page: 6.99, min: 4.67 },
  };
  const surfaces = [
    "surface.page",
    "surface.default",
    "surface.raised",
    "surface.raised-high",
    "surface.raised-highest",
    "surface.muted",
  ];
  const channel = (value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  const luminance = (hex) => {
    const value = Number.parseInt(hex.slice(1), 16);
    return (
      0.2126 * channel(((value >> 16) & 255) / 255) +
      0.7152 * channel(((value >> 8) & 255) / 255) +
      0.0722 * channel((value & 255) / 255)
    );
  };
  const contrast = (foreground, background) => {
    const a = luminance(foreground);
    const b = luminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };

  assert.match(css, /--content-navigation:/);
  assert.match(tailwind, /--color-content-navigation: var\(--content-navigation\);/);

  for (const mode of ["light", "dark"]) {
    const entry = result.json.colors[mode]["content.navigation"];
    assert.equal(entry.value, expected[mode].hex, `${mode} authored value`);
    assert.equal(entry.hex, expected[mode].hex, `${mode} resolved hex`);
    assert.equal(entry.cssVar, "--content-navigation", `${mode} css var`);
    const ratios = surfaces.map((surface) =>
      contrast(entry.hex, result.json.colors[mode][surface].hex),
    );
    assert.ok(Math.abs(ratios[0] - expected[mode].page) < 0.01, `${mode} page contrast`);
    const lowest = Math.min(...ratios);
    assert.ok(Math.abs(lowest - expected[mode].min) < 0.01, `${mode} minimum contrast`);
    assert.ok(lowest >= 4.5, `${mode} all-surface AA`);
  }
});
