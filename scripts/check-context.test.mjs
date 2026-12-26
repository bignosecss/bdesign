import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import {
  cssTypographyOffences,
  inlineStyleTypographyOffences,
  isRawTypography,
  rawTypographyOffences,
} from "./check-context.mjs";

test("raw typography classifier rejects raw utilities and keeps role/color utilities", () => {
  for (const base of [
    "font-bold",
    "font-[550]",
    "font-(--weight)",
    "font-[family-name:Inter]",
    "[font:700_14px_sans]",
    "[font-weight:700]",
    "[font-family:Inter]",
    "[font-size:14px]",
    "[line-height:1.5]",
    "[letter-spacing:0.02em]",
    "leading-6",
    "tracking-wide",
    "text-sm",
    "text-sm/6",
    "text-2xl",
    "text-body-md/6",
    "text-label-md/5",
    "text-label-sm/4",
    "text-code/1.5",
    "text-[14px]",
    "text-[length:--size]",
    "text-[var(--size)]",
    "text-(--size)",
    "text-(length:--size)",
    "text-(--size)/6",
  ]) {
    assert.equal(isRawTypography(base), true, `${base} should be rejected`);
  }

  for (const base of [
    "text-display-lg",
    "text-headline-md",
    "text-body-md",
    "text-label-sm",
    "text-caption",
    "text-code",
    "font-sans",
    "font-mono",
    "leading-trim",
    "text-content-primary/80",
    "text-accent-text/50",
    "text-[color:--var]",
    "text-[color:var(--accent-text)]",
    "text-[#ffcbf1]",
    "text-[rgb(0_0_0)]",
    "text-(color:--var)",
    "text-(color:var(--accent-text))",
    "text-(#ffcbf1)",
    "bg-accent-base",
    "border-border-default",
  ]) {
    assert.equal(isRawTypography(base), false, `${base} should be allowed`);
  }
});

test("raw typography utility scan catches modifiers, colors and variants per string literal", () => {
  const source = `export function Card() {
    return (
      <div className="text-body-md text-body-md/6 hover:text-label-md/5 md:[font:700_14px_sans]">
        <p>Use leading-edge copy and text-sm prose in JSX text.</p>
        <span className={"text-(--size) font-bold text-(color:--brand) text-content-primary/80"} />
        <span className={\`text-sm \${active ? "tracking-wide" : "tracking-normal"}\`} />
      </div>
    );
  }
  // font-bold in a comment is ignored.
  const pattern = /text-sm/;
  const noun = "Use prose in a plain string.";`;

  const offences = rawTypographyOffences("fixture.tsx", source);
  const tokens = offences.map((line) => line.match(/raw typography utility "([^"]+)"/)[1]).sort();
  assert.deepEqual(tokens, [
    "font-bold",
    "hover:text-label-md/5",
    "md:[font:700_14px_sans]",
    "text-(--size)",
    "text-body-md/6",
    "text-sm",
    "tracking-normal",
    "tracking-wide",
  ]);
  assert.ok(offences.every((line) => line.startsWith("fixture.tsx:")));
  assert.ok(
    offences.some(
      (line) => line.includes("raw typography utility") && line.includes("text-<role>"),
    ),
  );
});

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

test("inline style scan flags literal typography values and allows token variables", () => {
  const source = `export function Demo() {
  return (
    <div>
      <span style={{ fontWeight: "600", fontSize: 14, letterSpacing: "0.02em" }} />
      <span style={{ lineHeight: \`20px\`, fontFamily: "Inter, sans-serif" }} />
      <span style={{ fontWeight: -600 }} />
      <span style={{ fontWeight: "var(--text-label-md--font-weight)", fontSize: "inherit" }} />
      <span style={{ fontSize: \`var(--text-body-md)\`, lineHeight: "revert" }} />
      <span style={{ backgroundColor: "#fff", padding: 4 }} />
    </div>
  );
}

export function FoundationSpecimen({ spec, typography }: { spec: Record<string, string>; typography: Record<string, { fontFamily?: string }> }) {
  return (
    <div>
      <span
        style={{
          fontFamily: spec.fontFamily,
          fontSize: spec.fontSize,
          lineHeight: spec.lineHeight,
          fontWeight: spec.fontWeight,
          letterSpacing: spec.letterSpacing,
        }}
      />
      <span style={{ fontFamily: typography["body-md"]?.fontFamily }} />
      <span style={{ fontSize: \`\${spec.size}\` }} />
    </div>
  );
}`;

  const offences = inlineStyleTypographyOffences("fixture.tsx", source);
  assert.deepEqual(
    offences.map((line) => line.match(/raw inline typography style "([^"]+)"/)[1]),
    [
      "fontWeight: 600",
      "fontSize: 14",
      "letterSpacing: 0.02em",
      "lineHeight: 20px",
      "fontFamily: Inter, sans-serif",
      "fontWeight: -600",
    ],
  );
  assert.ok(offences.every((line) => line.startsWith("fixture.tsx:")));
  assert.deepEqual(inlineStyleTypographyOffences("fixture.css", ".x { font-size: 14px; }"), []);
});

test("inline style scan covers nested, conditional, spread and predeclared object literals", () => {
  const source = `export function Nested({ cond, base }: { cond: boolean; base: Record<string, unknown> }) {
  const preset = { fontSize: "18px", lineHeight: 24 };
  const spread = { ...base, fontWeight: 700 };
  const allowed = { fontFamily: "var(--font-sans)", fontWeight: "inherit", fontSize: dynamicSize };
  return (
    <div>
      {cond ? <span style={{ fontSize: "16px" }} /> : null}
      <span style={cond ? { fontWeight: 600 } : undefined} />
      <span style={preset} />
      <span style={{ ...spread }} />
      <span style={{ ...allowed }} />
      <span style={cond ? allowed : undefined} />
    </div>
  );
}`;
  const offences = inlineStyleTypographyOffences("fixture.tsx", source);
  assert.deepEqual(
    offences.map((line) => line.match(/raw inline typography style "([^"]+)"/)[1]),
    ["fontSize: 18px", "lineHeight: 24", "fontWeight: 700", "fontSize: 16px", "fontWeight: 600"],
  );
  assert.deepEqual(
    inlineStyleTypographyOffences("fixture.ts", 'export const style = { fontSize: "14px" };').map(
      (line) => line.match(/raw inline typography style "([^"]+)"/)[1],
    ),
    ["fontSize: 14px"],
  );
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
