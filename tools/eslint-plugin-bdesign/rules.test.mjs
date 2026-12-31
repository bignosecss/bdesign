import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import plugin from "./index.mjs";
import { isRawTypography } from "./lib/tailwind.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const tsx = (code) => ({ code, filename: "fixture.tsx" });
const patternFile = "apps/docs/components/pattern-demos/ai-demo.demo.tsx";
const component = (code, filename = "packages/react/src/components/Demo/Demo.tsx") => ({
  code,
  filename,
});

describe("raw typography classifier", () => {
  it("rejects raw utilities and keeps role/color utilities", () => {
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
});

describe("bdesign/no-raw-typography", () => {
  ruleTester.run("no-raw-typography", plugin.rules["no-raw-typography"], {
    valid: [
      tsx(`export function Card() {
        return (
          <div className="text-body-md text-content-primary/80 font-mono">
            <p>Use leading-edge copy and text-sm prose in JSX text.</p>
            <span style={{ fontFamily: "var(--font-sans)", fontWeight: "inherit" }} />
          </div>
        );
      }
      // font-bold in a comment is ignored.
      const pattern = /text-sm font-bold leading-6/;`),
      tsx(`export function Allowed({ spec }: { spec: Record<string, string> }) {
        return <span style={{ fontFamily: spec.fontFamily, fontSize: spec.fontSize }} />;
      }`),
      tsx(`export const style = { fontSize: dynamicSize, color: "var(--content-primary)" };`),
    ],
    invalid: [
      {
        ...tsx(`export function Card() {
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
  const noun = "Use prose in a plain string.";`),
        errors: [
          { message: /raw typography utility "text-body-md\/6".*text-<role>/ },
          { message: /raw typography utility "hover:text-label-md\/5"/ },
          { message: /raw typography utility "md:\[font:700_14px_sans\]"/ },
          { message: /raw typography utility "text-\(--size\)"/ },
          { message: /raw typography utility "font-bold"/ },
          { message: /raw typography utility "text-sm"/ },
          { message: /raw typography utility "tracking-wide"/ },
          { message: /raw typography utility "tracking-normal"/ },
        ],
      },
      {
        ...tsx(`export function Demo() {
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
  }`),
        errors: [
          { message: /raw inline typography style "fontWeight: 600".*var\(--text-<role>/ },
          { message: /raw inline typography style "fontSize: 14"/ },
          { message: /raw inline typography style "letterSpacing: 0.02em"/ },
          { message: /raw inline typography style "lineHeight: 20px"/ },
          { message: /raw inline typography style "fontFamily: Inter, sans-serif"/ },
          { message: /raw inline typography style "fontWeight: -600"/ },
        ],
      },
      {
        ...tsx(`export function Nested({ cond, base }: { cond: boolean; base: Record<string, unknown> }) {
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
  }`),
        errors: [
          { message: /raw inline typography style "fontSize: 18px"/ },
          { message: /raw inline typography style "lineHeight: 24"/ },
          { message: /raw inline typography style "fontWeight: 700"/ },
          { message: /raw inline typography style "fontSize: 16px"/ },
          { message: /raw inline typography style "fontWeight: 600"/ },
        ],
      },
      {
        ...tsx(`export const style = { fontSize: "14px", fontWeight: 700 };`),
        errors: [
          { message: /raw inline typography style "fontSize: 14px"/ },
          { message: /raw inline typography style "fontWeight: 700"/ },
        ],
      },
    ],
  });
});

describe("bdesign/no-primitive-utility", () => {
  ruleTester.run("no-primitive-utility", plugin.rules["no-primitive-utility"], {
    valid: [
      tsx(
        `export const classes = "bg-surface-default text-content-primary border-border-default";`,
      ),
      tsx(`// bg-primitive-base is mentioned only in a comment
        export const classes = "bg-surface-default";`),
    ],
    invalid: [
      {
        ...tsx(
          `export const classes = "bg-primitive-base text-primitive-ink border-primitive-line";`,
        ),
        errors: [
          { message: /no-primitive-utility: primitive utility "bg-primitive-base".*DESIGN\.md/ },
          { message: /primitive utility "text-primitive-ink"/ },
          { message: /primitive utility "border-primitive-line"/ },
        ],
      },
    ],
  });
});

describe("bdesign/transition-property", () => {
  ruleTester.run("transition-property", plugin.rules["transition-property"], {
    valid: [
      tsx(`export const classes = "transition-[opacity,scale] scale-95";`),
      tsx(`export const classes = "transition-[opacity,translate]";`),
      tsx(`export const classes = "transition-colors hover:bg-surface-muted disabled:opacity-50";`),
      tsx(
        `export function Row({ disabled }: { disabled: boolean }) {
          return <div className={cn("transition-colors", disabled && "opacity-50")} />;
        }`,
      ),
      tsx(
        `export function Row({ disabled }: { disabled: boolean }) {
          return <div className="transition-colors data-[disabled]:opacity-50" />;
        }`,
      ),
      tsx(`// transition-[opacity,transform] and transition-colors scale-95 in a comment are ignored
        export const classes = "transition-opacity";`),
    ],
    invalid: [
      {
        ...tsx(`export const classes = "transition-[opacity,transform]";`),
        errors: [
          {
            message:
              /transition-property: "transition-\[opacity,transform\]" transitions transform.*Tailwind v4.*DESIGN\.md/,
          },
        ],
      },
      {
        ...tsx(`export const classes = "transition-[transform]";`),
        errors: [{ message: /"transition-\[transform\]" transitions transform/ }],
      },
      {
        ...tsx(`export function Row() {
          return <div className="transition-colors scale-95" />;
        }`),
        errors: [
          { message: /transition-colors is combined with state utility "scale-95".*DESIGN\.md/ },
        ],
      },
      {
        ...tsx(`export function Row() {
          return <div className="transition-colors hover:opacity-50" />;
        }`),
        errors: [
          { message: /transition-colors is combined with state utility "hover:opacity-50"/ },
        ],
      },
      {
        ...tsx(`const base = "transition-colors";
        export function Row({ ready }: { ready: boolean }) {
          return <div className={cn(base, ready && "translate-y-1")} />;
        }`),
        errors: [{ message: /transition-colors is combined with state utility "translate-y-1"/ }],
      },
      {
        ...tsx(`export function Row({ open }: { open: boolean }) {
          return <div className={open ? "transition-colors" : "transition-colors opacity-100"} />;
        }`),
        errors: [{ message: /transition-colors is combined with state utility "opacity-100"/ }],
      },
    ],
  });
});

describe("bdesign/reduced-motion", () => {
  ruleTester.run("reduced-motion", plugin.rules["reduced-motion"], {
    valid: [
      component(
        `export function Demo() {
          return <div className="data-[starting-style]:opacity-0 motion-reduce:transition-none motion-reduce:data-[starting-style]:opacity-100" />;
        }`,
      ),
      component(
        `export function Demo() {
          return <div className="data-[starting-style]:opacity-0" />;
        }`,
        "packages/react/src/components/Demo/Demo.demo.tsx",
      ),
      component(
        `export function Demo() {
          return <div className="data-[starting-style]:opacity-0" />;
        }`,
        "packages/react/src/components/Demo/Demo.test.tsx",
      ),
      component(
        `export function Demo() {
          return <div className="data-[starting-style]:opacity-0" />;
        }`,
        "apps/docs/components/Demo.tsx",
      ),
      component(`export function Demo() { return <div className="opacity-100" />; }`),
    ],
    invalid: [
      {
        ...component(
          `export function Demo() {
            return <div className="data-[starting-style]:opacity-0" />;
          }`,
        ),
        errors: [
          {
            message:
              /reduced-motion: uses data-\[starting-style\] without motion-reduce:transition-none and motion-reduce:data-\[starting-style\]:.*motion\.spec\.ts/,
          },
        ],
      },
      {
        ...component(
          `export function Demo() {
            return <div className="data-[starting-style]:opacity-0 motion-reduce:transition-none" />;
          }`,
        ),
        errors: [{ message: /without motion-reduce:data-\[starting-style\]:/ }],
      },
      {
        ...component(
          `export function Demo() {
            return <div className="data-[starting-style]:opacity-0 motion-reduce:data-[starting-style]:opacity-100" />;
          }`,
        ),
        errors: [{ message: /without motion-reduce:transition-none/ }],
      },
    ],
  });
});

describe("bdesign/no-raw-color", () => {
  ruleTester.run("no-raw-color", plugin.rules["no-raw-color"], {
    valid: [
      tsx(
        `export const styles = { wrap: "text-content-primary bg-surface-default border-border-default" };`,
      ),
      tsx(`// #ff0000 and rgb(0 0 0) in a comment are ignored
        export const token = "var(--content-primary)";`),
    ],
    invalid: [
      {
        ...tsx(`export const styles = { color: "#ff0000", shadow: "rgba(0, 0, 0, 0.4)" };`),
        errors: [
          { message: /no-raw-color: raw color "#ff0000".*DESIGN\.md/ },
          { message: /raw color "rgba\("/ },
        ],
      },
      {
        ...tsx(`export const accents = ["hsl(300 50% 50%)", "oklch(0.6 0.1 300)"];`),
        errors: [{ message: /raw color "hsl\("/ }, { message: /raw color "oklch\("/ }],
      },
      {
        ...tsx(
          `export const accents = ["RGB(255, 0, 0)", "HSL(300 50% 50%)", "OKLCH(0.6 0.1 300)"];`,
        ),
        errors: [
          { message: /raw color "RGB\("/ },
          { message: /raw color "HSL\("/ },
          { message: /raw color "OKLCH\("/ },
        ],
      },
      {
        ...tsx(`export function Swatch() {
          return <span style={{ background: "#fff" }} />;
        }`),
        errors: [{ message: /no-raw-color: raw color "#fff".*semantic token for that role/ }],
      },
    ],
  });
});

describe("bdesign/no-style-props", () => {
  ruleTester.run("no-style-props", plugin.rules["no-style-props"], {
    valid: [
      component(`export type DemoProps = ComponentProps<"button"> & {
        variant?: "filled" | "text";
        size?: "sm" | "md";
        className?: string;
      };`),
      component(`export interface DemoProps extends ComponentProps<"button"> { label: string }`),
      component(`export type DemoStyle = { color: string; padding: number };`),
      component(
        `export type DemoProps = { color: string };`,
        "packages/react/src/components/Demo/Demo.demo.tsx",
      ),
      component(`export type DemoProps = { color: string };`, "packages/react/src/lib/Helper.tsx"),
    ],
    invalid: [
      {
        ...component(`export type DemoProps = ComponentProps<"button"> & {
          color?: string;
          paddingX?: number;
          fontSize?: string;
          variant?: "filled";
        };`),
        errors: [
          {
            message: /no-style-props: style prop "color".*DESIGN\.md Components.*expose a role/,
          },
          { message: /style prop "paddingX"/ },
          { message: /style prop "fontSize"/ },
        ],
      },
      {
        ...component(
          `export type DemoProps = ({ backgroundColor: string }) & { lineHeight: number };`,
        ),
        errors: [
          { message: /style prop "backgroundColor"/ },
          { message: /style prop "lineHeight"/ },
        ],
      },
      {
        ...component(
          `export interface DemoProps { borderRadius: string; marginTop: number; label: string }`,
        ),
        errors: [{ message: /style prop "borderRadius"/ }, { message: /style prop "marginTop"/ }],
      },
      {
        ...component(`export type DemoProps = { "margin": number };`),
        errors: [{ message: /style prop "margin"/ }],
      },
    ],
  });
});

describe("bdesign/control-shape", () => {
  ruleTester.run("control-shape", plugin.rules["control-shape"], {
    valid: [
      component(`export function Demo() { return <Button>Save</Button>; }`),
      component(
        `export function Demo() { return <IconButton aria-label="Copy" className="size-7" />; }`,
      ),
      component(`export function Demo() { return <button className="rounded-full px-3" />; }`),
      component(
        `export function Demo() {
          return (
            <button data-shape="surface" className="rounded-sm p-2">
              <span>Swatch</span>
            </button>
          );
        }`,
      ),
      component(
        `export function Demo() {
          return (
            <Button className={cn("px-2", active && "md:px-4")}>Save</Button>
          );
        }`,
      ),
      component(
        `export function Demo() { return <Button className="rounded-md">Save</Button>; }`,
        "packages/react/src/components/Demo/Demo.test.tsx",
      ),
    ],
    invalid: [
      {
        ...component(
          `export function Demo() { return <Button className="rounded-md px-2">Save</Button>; }`,
        ),
        errors: [
          {
            message:
              /control-shape: Button cannot override control shape with "rounded-md".*DESIGN\.md Shapes/,
          },
        ],
      },
      {
        ...component(
          `export function Demo() {
            return (
              <IconButton
                aria-label="Copy"
                className={cn("size-7", active && "sm:rounded-sm")}
              />
            );
          }`,
        ),
        errors: [
          {
            message: /control-shape: IconButton cannot override control shape with "rounded-sm"/,
          },
        ],
      },
      {
        ...component(
          `export function Demo() { return <button className="rounded-md px-2">Expand</button>; }`,
        ),
        errors: [
          {
            message: /control-shape: raw <button> uses "rounded-md".*DESIGN\.md Shapes/,
          },
        ],
      },
      {
        ...component(
          `export function Page() { return <button className="rounded-lg">Go</button>; }`,
          "apps/docs/app/page.tsx",
        ),
        errors: [{ message: /raw <button> uses "rounded-lg"/ }],
      },
    ],
  });
});

describe("bdesign/ai-streaming", () => {
  const templateFile = "templates/ai-chat/src/components/chat-view.tsx";
  const pattern = (code, filename = patternFile) => ({ code, filename });
  ruleTester.run("ai-streaming", plugin.rules["ai-streaming"], {
    valid: [
      pattern(`export function Demo() { return <Markdown streaming={streaming}>Hi</Markdown>; }`),
      pattern(`export function Demo() { return <Markdown streaming={false}>Hi</Markdown>; }`),
      pattern(
        `export function Demo() { return <StreamingText variant="blur-in" streaming={segments} />; }`,
      ),
      pattern(`export function Demo() { return <StreamingText variant="blur-in" text="Hi" />; }`),
      pattern(
        `export function Demo() { return <Reasoning streaming={false}>Thinking</Reasoning>; }`,
      ),
      pattern(`export function Demo() { return <Terminal streaming={false} lines={lines} />; }`),
      pattern(
        `export function Demo() { return <Markdown streaming caret>Hi</Markdown>; }`,
        "packages/react/src/components/Markdown/Markdown.demo.tsx",
      ),
      pattern(
        `export function Demo() { return <StreamingText variant="typewriter" text="Hi" />; }`,
        "apps/docs/components/pattern-demos/other.demo.tsx",
      ),
      pattern(
        `export function Demo() { return <Markdown streaming={streaming}>Hi</Markdown>; }`,
        templateFile,
      ),
      pattern(
        `export function Demo() { return <Reasoning streaming={false}>Thinking</Reasoning>; }`,
        templateFile,
      ),
    ],
    invalid: [
      {
        ...pattern(
          `export function Demo() { return <Markdown streaming={streaming} caret>Hi</Markdown>; }`,
        ),
        errors: [{ message: /ai-streaming: AI surface passes caret to Markdown.*DESIGN\.md/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <Markdown streaming={streaming} caret={true}>Hi</Markdown>; }`,
        ),
        errors: [{ message: /AI surface passes caret to Markdown/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <Markdown streaming={streaming} caret={false}>Hi</Markdown>; }`,
        ),
        errors: [{ message: /the caret prop is removed/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <StreamingText variant="blur-in" streaming={segments} caret={streaming} />; }`,
        ),
        errors: [{ message: /AI surface passes caret to StreamingText/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <StreamingText variant="typewriter" text="Hi" />; }`,
        ),
        errors: [{ message: /variant="typewriter".*DESIGN\.md/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <StreamingText variant="caret" text="Hi" />; }`,
        ),
        errors: [{ message: /variant="caret"/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <Reasoning streaming={active}>Thinking</Reasoning>; }`,
        ),
        errors: [{ message: /Reasoning without streaming=\{false\}/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <Terminal streaming={visible} lines={lines} />; }`,
        ),
        errors: [{ message: /streams Terminal output with a caret/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <Reasoning>Thinking</Reasoning>; }`,
          "apps/docs/components/pattern-demos/ai-demo.demo.en.tsx",
        ),
        errors: [{ message: /Reasoning without streaming=\{false\}/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <Markdown streaming={streaming} caret>Hi</Markdown>; }`,
          templateFile,
        ),
        errors: [{ message: /ai-streaming: AI surface passes caret to Markdown/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <Reasoning streaming={thinking}>Thinking</Reasoning>; }`,
          templateFile,
        ),
        errors: [{ message: /Reasoning without streaming=\{false\}/ }],
      },
      {
        ...pattern(
          `export function Demo() { return <StreamingText variant="caret" text="Hi" streaming />; }`,
          templateFile,
        ),
        errors: [{ message: /variant="caret"/ }],
      },
    ],
  });
});

describe("bdesign/composer-lane", () => {
  const docsFile = (code, filename = "apps/docs/components/Demo.tsx") => ({ code, filename });
  ruleTester.run("composer-lane", plugin.rules["composer-lane"], {
    valid: [
      docsFile(`export function Demo() {
        return (
          <Chat
            composerPlacement="overlay"
            composer={
              <ComposerLane rail>
                <PromptInput label="Message" value="" onValueChange={() => {}} onSubmit={() => {}} />
              </ComposerLane>
            }
          />
        );
      }`),
      docsFile(`export function Demo() {
        return <Chat><MessageScroller label="Conversation" /></Chat>;
      }`),
      docsFile(
        `export function Demo() {
          return <Chat composer={<div className="bg-surface-default pt-3"><PromptInput /></div>} />;
        }`,
        "packages/react/src/components/Chat/Chat.demo.tsx",
      ),
    ],
    invalid: [
      {
        ...docsFile(`export function Demo() {
          return (
            <Chat
              composerPlacement="overlay"
              composer={
                <div className="bg-surface-default px-2 pb-2 pt-3">
                  <PromptInput label="Message" value="" onValueChange={() => {}} onSubmit={() => {}} />
                </div>
              }
            />
          );
        }`),
        errors: [
          {
            message:
              /composer-lane: docs Chat composer must render <ComposerLane> directly.*transparent/,
          },
        ],
      },
      {
        ...docsFile(`export function Demo() {
          const composer = <div className="bg-surface-default pt-3"><PromptInput /></div>;
          return <Chat composer={composer} />;
        }`),
        errors: [{ message: /must render <ComposerLane> directly/ }],
      },
    ],
  });
});

describe("bdesign/demo-preview-slot", () => {
  const previewFile = (code, filename = "apps/docs/components/demo-preview.tsx") => ({
    code,
    filename,
  });
  ruleTester.run("demo-preview-slot", plugin.rules["demo-preview-slot"], {
    valid: [
      previewFile(`export function DemoPreview({ children, replayKey }) {
        return (
          <Tabs>
            <TabsContent value="preview">
              <div className="absolute right-3 top-3" />
              <div key={replayKey} className="flex w-full min-w-0 justify-center [&>*]:min-w-0">
                {children}
              </div>
            </TabsContent>
            <TabsContent value="code" keepMounted>
              <div key="code" className="min-w-0">{children}</div>
            </TabsContent>
          </Tabs>
        );
      }`),
      previewFile(
        `<TabsContent value="preview"><div key={k} className="min-w-0">{children}</div></TabsContent>`,
        "apps/docs/components/other.tsx",
      ),
    ],
    invalid: [
      {
        ...previewFile(`export function DemoPreview({ children, replayKey }) {
          return (
            <TabsContent value="preview">
              <div key={replayKey} className="min-w-0">{children}</div>
            </TabsContent>
          );
        }`),
        errors: [
          {
            message:
              /demo-preview-slot: preview slot wrapper is missing "flex, w-full, justify-center, \[&>\*\]:min-w-0".*fill the panel/,
          },
        ],
      },
      {
        ...previewFile(`export function DemoPreview({ children }) {
          return <TabsContent value="preview">{children}</TabsContent>;
        }`),
        errors: [{ message: /preview TabsContent has no keyed content wrapper/ }],
      },
    ],
  });
});

describe("bdesign/no-legacy-namespace-api", () => {
  const implementation = (code) => ({
    code,
    filename: "packages/react/src/components/Demo/Demo.tsx",
  });
  const usage = (code) => ({
    code,
    filename: "apps/docs/components/demo-usage.tsx",
  });
  ruleTester.run("no-legacy-namespace-api", plugin.rules["no-legacy-namespace-api"], {
    valid: [
      usage(`import { Dialog, DialogTrigger } from "@bdesign-react/Dialog";
        export function Demo() {
          return (
            <Dialog>
              <DialogTrigger>Open</DialogTrigger>
            </Dialog>
          );
        }`),
      usage(`import { ToastProvider, useToast } from "@bdesign-react/Toast";
        export function Demo() {
          const toast = useToast();
          return <ToastProvider>{toast ? null : null}</ToastProvider>;
        }`),
      implementation(`export function Demo() { return null; }
        export const demoVariants = "flat";`),
      usage(
        `export const copy = Object.assign({}, { label: "Allowed outside component source" });`,
      ),
      implementation(`const merged = Object.assign({}, { label: "Local helper" });
        export function Demo() { return merged; }
        export const demoVariants = "flat";`),
    ],
    invalid: [
      {
        ...usage(`import { Dialog } from "@bdesign-react/Dialog";
          export function Demo() {
            return <Dialog.Trigger />;
          }`),
        errors: [
          {
            message:
              /bdesign\/no-legacy-namespace-api: "Dialog\.Trigger" is a removed namespace member \(DECISIONS D48\).*"DialogTrigger"/,
          },
        ],
      },
      {
        ...usage(`import { Menu } from "@bdesign-react/Menu";
          export function Demo() {
            return Menu.Content;
          }`),
        errors: [
          {
            message:
              /"Menu\.Content" is a removed namespace member \(DECISIONS D48\).*"MenuContent"/,
          },
        ],
      },
      {
        ...usage(`import { Toast } from "@bdesign-react/Toast";
          export function Demo() {
            return Toast.useToast();
          }`),
        errors: [
          {
            message:
              /"Toast\.useToast" is a removed namespace member \(DECISIONS D48\).*"useToast"/,
          },
        ],
      },
      {
        ...usage(`import { Dialog as D } from "@bdesign-react/Dialog";
          export function Demo() {
            return <D.Trigger />;
          }`),
        errors: [
          {
            message:
              /bdesign\/no-legacy-namespace-api: "Dialog\.Trigger" is a removed namespace member \(DECISIONS D48\).*"DialogTrigger"/,
          },
        ],
      },
      {
        ...usage(`import { Menu as M } from "@bdesign-react/Menu";
          export function Demo() {
            return M.Content;
          }`),
        errors: [
          {
            message:
              /"Menu\.Content" is a removed namespace member \(DECISIONS D48\).*"MenuContent"/,
          },
        ],
      },
      {
        ...usage(`import { DialogRoot } from "@bdesign-react/Dialog";
          export type TabProps = TabsRootProps;`),
        errors: [
          { message: /"DialogRoot" was removed \(DECISIONS D48\).*"Dialog"/ },
          { message: /"TabsRootProps" was removed \(DECISIONS D48\).*"TabsProps"/ },
        ],
      },
      {
        ...usage(`import { Menu } from "@bdesign-react/Menu";
          export function Demo() {
            return Menu.UnknownPart;
          }`),
        errors: [
          {
            message:
              /dotted component member "Menu\.UnknownPart" is forbidden \(DECISIONS D48\).*"MenuUnknownPart"/,
          },
        ],
      },
      {
        ...implementation(`import { Dialog } from "./Dialog";
          export const Demo = Object.assign(Dialog, { Trigger: () => null });`),
        errors: [
          {
            message:
              /bdesign\/no-legacy-namespace-api: Object\.assign namespace construction is forbidden \(DECISIONS D48\)/,
          },
        ],
      },
      {
        ...implementation(`function Provider() { return null; }
          export const Demo = { Provider };`),
        errors: [
          {
            message:
              /bdesign\/no-legacy-namespace-api: an exported object-literal namespace is forbidden \(DECISIONS D48\)/,
          },
        ],
      },
    ],
  });
});
