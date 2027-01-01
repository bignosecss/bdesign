import assert from "node:assert/strict";
import test from "node:test";
import {
  generate,
  oklchToHex,
  parseDesign,
  toOklch,
  validateTypography,
} from "../scripts/lib/design.mjs";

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
  assert.match(toOklch("#ffffff"), /^oklch\([\d.]+% [\d.]+ [\d.]+\)$/);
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

test("typography roles use unitless line-heights that reproduce the authored px values", () => {
  const expectedPx = {
    "display-lg": 68,
    "headline-xl": 40,
    "headline-lg": 32,
    "headline-md": 28,
    "headline-sm": 24,
    "body-lg": 24,
    "body-md": 20,
    "body-sm": 16,
    "label-lg": 24,
    "label-md": 20,
    "label-sm": 16,
    caption: 11 * 1.333,
    code: 13 * 1.5,
  };
  const roles = Object.keys(result.tokens.typography);
  assert.equal(roles.length, 13);
  assert.deepEqual(validateTypography(result.tokens), []);

  for (const [name, px] of Object.entries(expectedPx)) {
    const spec = result.tokens.typography[name];
    assert.equal(typeof spec.lineHeight, "number", `${name} lineHeight is unitless`);
    const computed = Number.parseFloat(spec.fontSize) * spec.lineHeight;
    assert.ok(Math.abs(computed - px) < 0.01, `${name}: ${computed}px vs ${px}px`);
    assert.match(css, new RegExp(`--text-${name}--line-height: ${spec.lineHeight};`));
    assert.match(tailwind, new RegExp(`--text-${name}--line-height: ${spec.lineHeight};`));
  }
  assert.match(css, /--text-display-lg--line-height: 1\.0625;/);
  assert.match(css, /--text-display-lg--letter-spacing: -0\.03em;/);
  assert.match(tailwind, /--text-display-lg--letter-spacing: -0\.03em;/);
  assert.match(css, /--text-headline-md--line-height: 1\.5556;/);
  assert.match(css, /--text-body-md--line-height: 1\.4286;/);
});

test("spacing measure tokens are emitted for Latin and CJK prose", () => {
  assert.equal(result.tokens.spacing["measure-prose"], "65ch");
  assert.equal(result.tokens.spacing["measure-prose-cjk"], "40ic");
  assert.equal(result.json.spacing["measure-prose"], "65ch");
  assert.equal(result.json.spacing["measure-prose-cjk"], "40ic");
  assert.match(css, /--spacing-measure-prose: 65ch;/);
  assert.match(css, /--spacing-measure-prose-cjk: 40ic;/);
  assert.ok(result.files["tokens.d.ts"].includes('"--spacing-measure-prose"'));
  assert.ok(result.files["tokens.d.ts"].includes('"--spacing-measure-prose-cjk"'));
});

test("typography validation rejects invalid values and unstable roles", () => {
  const clone = () => JSON.parse(JSON.stringify(result.tokens));
  assert.deepEqual(validateTypography(clone()), []);

  let tokens = clone();
  tokens.typography["body-md"].fontSize = "14rem";
  assert.match(validateTypography(tokens).join("\n"), /body-md\.fontSize must be a px length/);

  tokens = clone();
  tokens.typography["body-md"].lineHeight = "20px";
  assert.match(validateTypography(tokens).join("\n"), /body-md\.lineHeight must be a unitless/);

  tokens = clone();
  tokens.typography["body-md"].lineHeight = 0.5;
  assert.match(validateTypography(tokens).join("\n"), /body-md\.lineHeight must be a unitless/);

  tokens = clone();
  tokens.typography["display-lg"].fontWeight = 600;
  assert.match(validateTypography(tokens).join("\n"), /display-lg\.fontWeight must be 700/);

  tokens = clone();
  tokens.typography["body-sm"].fontWeight = 500;
  assert.match(validateTypography(tokens).join("\n"), /body-sm\.fontWeight must be 400/);

  tokens = clone();
  tokens.typography["label-md"].fontWeight = 400;
  assert.match(validateTypography(tokens).join("\n"), /label-md\.fontWeight must be 500/);

  tokens = clone();
  tokens.typography["label-md"].fontWeight = 600;
  assert.match(validateTypography(tokens).join("\n"), /label-md\.fontWeight must be 500/);

  tokens = clone();
  tokens.typography["label-lg"].fontWeight = 700;
  assert.match(validateTypography(tokens).join("\n"), /label-lg\.fontWeight must be 500/);

  tokens = clone();
  tokens.typography["label-lg"].fontWeight = 600;
  assert.match(validateTypography(tokens).join("\n"), /label-lg\.fontWeight must be 500/);

  tokens = clone();
  tokens.typography["label-sm"].fontWeight = 500;
  assert.match(validateTypography(tokens).join("\n"), /label-sm\.fontWeight must be 600/);

  tokens = clone();
  tokens.typography["label-sm"].fontWeight = 400;
  assert.match(validateTypography(tokens).join("\n"), /label-sm\.fontWeight must be 600/);

  tokens = clone();
  tokens.typography.caption.fontWeight = 500;
  assert.match(validateTypography(tokens).join("\n"), /caption\.fontWeight must be 600/);

  tokens = clone();
  tokens.typography.code.fontWeight = 500;
  assert.match(validateTypography(tokens).join("\n"), /code\.fontWeight must be 400/);

  tokens = clone();
  tokens.typography.caption.fontWeight = "bold";
  assert.match(
    validateTypography(tokens).join("\n"),
    /caption\.fontWeight must be a numeric weight/,
  );

  tokens = clone();
  tokens.typography.caption.fontWeight = 50;
  assert.match(
    validateTypography(tokens).join("\n"),
    /caption\.fontWeight must be a numeric weight/,
  );

  tokens = clone();
  tokens.typography["body-md"].letterSpacing = "0.02";
  assert.match(validateTypography(tokens).join("\n"), /letterSpacing must be an em value/);

  tokens = clone();
  tokens.typography["body-md"].letterSpacing = "0.5em";
  assert.match(validateTypography(tokens).join("\n"), /letterSpacing must be within/);

  tokens = clone();
  tokens.typography["extra"] = JSON.parse(JSON.stringify(tokens.typography["body-md"]));
  const extraErrors = validateTypography(tokens).join("\n");
  assert.match(extraErrors, /defines 14 roles; expected 13/);
  assert.match(extraErrors, /unexpected role "extra"/);

  tokens = clone();
  delete tokens.typography.caption;
  const missingErrors = validateTypography(tokens).join("\n");
  assert.match(missingErrors, /defines 12 roles; expected 13/);
  assert.match(missingErrors, /missing stable role "caption"/);
});

test("optional letterSpacing accepts em values and generates vars and types", () => {
  const fixture = (tracking) => `---
name: tracking-fixture
---
\`\`\`yaml
colors:
  light: {}
  dark: {}
typography:
  body-md:
    fontFamily: sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.4286
  label-sm:
    fontFamily: sans-serif
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3333${tracking === undefined ? "" : `\n    letterSpacing: ${tracking}`}
  code:
    fontFamily: monospace
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
spacing: {}
rounded: {}
motion: {}
components: {}
\`\`\`
`;

  const withoutTracking = generate(fixture());
  assert.doesNotMatch(withoutTracking.files["styles.css"], /--letter-spacing/);
  assert.doesNotMatch(withoutTracking.files["tailwind.css"], /--letter-spacing/);
  assert.doesNotMatch(withoutTracking.files["tokens.d.ts"], /--letter-spacing/);

  const tracked = generate(fixture("-0.02em"));
  assert.match(tracked.files["styles.css"], /--text-label-sm--letter-spacing: -0\.02em;/);
  assert.match(tracked.files["tailwind.css"], /--text-label-sm--letter-spacing: -0\.02em;/);
  assert.ok(tracked.files["tokens.d.ts"].includes('"--text-label-sm--letter-spacing"'));
  assert.equal(tracked.json.typography["label-sm"].letterSpacing, "-0.02em");

  assert.throws(() => parseDesign(fixture("2px")), /letterSpacing must be an em value/);
  assert.throws(() => parseDesign(fixture("0.02")), /letterSpacing must be an em value/);
  assert.equal(
    parseDesign(fixture("0.07em")).tokens.typography["label-sm"].letterSpacing,
    "0.07em",
  );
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

test("neutral roles are zero-chroma gray and keep their promised contrast floors", () => {
  const neutralRoles = [
    ...[
      "surface.page",
      "surface.default",
      "surface.raised",
      "surface.raised-high",
      "surface.raised-highest",
      "surface.muted",
    ],
    ...["content.primary", "content.secondary", "content.navigation", "content.tertiary"],
    ...["border.default", "border.strong", "border.control"],
    "decoration.grid",
  ];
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

  for (const mode of ["light", "dark"]) {
    const hex = (role) => result.json.colors[mode][role].hex;
    for (const role of neutralRoles) {
      const value = hex(role);
      assert.match(value, /^#[0-9a-f]{6}$/, `${mode} ${role} is an opaque hex`);
      const [r, g, b] = [1, 3, 5].map((index) => value.slice(index, index + 2));
      assert.ok(r === g && g === b, `${mode} ${role} (${value}) is zero-chroma gray`);
    }

    // DESIGN.md promises content.primary >= 13:1 in light and >= 9.5:1 in dark on every surface.
    const primaryFloor = mode === "light" ? 13 : 9.5;
    for (const surface of surfaces) {
      const ratio = contrast(hex("content.primary"), hex(surface));
      assert.ok(
        ratio >= primaryFloor,
        `${mode} content.primary on ${surface} is ${ratio.toFixed(2)}:1 (needs ${primaryFloor}:1)`,
      );
    }

    // content.tertiary stays readable on surface.page and surface.default only.
    for (const surface of ["surface.page", "surface.default"]) {
      const ratio = contrast(hex("content.tertiary"), hex(surface));
      assert.ok(ratio >= 4.5, `${mode} content.tertiary on ${surface} is ${ratio.toFixed(2)}:1`);
    }

    // border.control keeps >= 4:1 against surface.default.
    const control = contrast(hex("border.control"), hex("surface.default"));
    assert.ok(
      control >= 4,
      `${mode} border.control on surface.default is ${control.toFixed(2)}:1 (needs 4:1)`,
    );

    // decoration.grid is border.default mixed 32% over surface.page.
    const border = Number.parseInt(hex("border.default").slice(1), 16);
    const page = Number.parseInt(hex("surface.page").slice(1), 16);
    const mixed = [16, 8, 0].map((shift) =>
      Math.round(0.32 * ((border >> shift) & 255) + 0.68 * ((page >> shift) & 255)),
    );
    const expectedGrid = `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
    assert.equal(hex("decoration.grid"), expectedGrid, `${mode} decoration.grid 32% mix`);
  }
});

test("content.navigation is emitted in both modes and meets AA on every surface", () => {
  const expected = {
    light: { hex: "#5f5f5f", page: 6.39, min: 4.93 },
    dark: { hex: "#9e9e9e", page: 7.1, min: 4.72 },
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
