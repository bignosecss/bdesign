import assert from "node:assert/strict";
import test from "node:test";
import { scanSource } from "./check-design-norms.mjs";

const componentFile = "packages/react/src/components/Demo/Demo.tsx";
const patternFile = "apps/docs/components/pattern-demos/ai-demo.demo.tsx";

const rules = (errors) => errors.map((error) => error.message);

test("Button and IconButton cannot override shape with rounded-*", () => {
  assert.equal(scanSource(componentFile, `<Button>Save</Button>`).length, 0);
  assert.equal(
    scanSource(componentFile, `<IconButton aria-label="Copy" className="size-7" />`).length,
    0,
  );
  assert.match(
    rules(scanSource(componentFile, `<Button className="rounded-md px-2">Save</Button>`))[0],
    /Button cannot override control shape with "rounded-md"/,
  );
  assert.match(
    rules(
      scanSource(
        componentFile,
        `<IconButton aria-label="Copy" className={cn("size-7", active && "sm:rounded-sm")} />`,
      ),
    )[0],
    /IconButton cannot override control shape with "rounded-sm"/,
  );
});

test("raw buttons allow full radius and marked surface tiles only", () => {
  assert.equal(scanSource(componentFile, `<button className="rounded-full px-3" />`).length, 0);
  assert.equal(
    scanSource(
      componentFile,
      `<button data-shape="surface" className="rounded-sm p-2"><span>Swatch</span></button>`,
    ).length,
    0,
  );
  assert.match(
    rules(scanSource(componentFile, `<button className="rounded-md px-2">Expand</button>`))[0],
    /raw <button> uses "rounded-md"/,
  );
});

test("AI Pattern demos require caret={false} whenever streaming", () => {
  assert.equal(
    scanSource(patternFile, `<Markdown streaming={streaming} caret={false}>Hi</Markdown>`).length,
    0,
  );
  assert.equal(scanSource(patternFile, `<Markdown streaming={false}>Hi</Markdown>`).length, 0);
  assert.equal(
    scanSource(
      patternFile,
      `<StreamingText variant="blur-in" streaming={segments} caret={false} />`,
    ).length,
    0,
  );
  assert.match(
    rules(scanSource(patternFile, `<Markdown streaming={streaming}>Hi</Markdown>`))[0],
    /streams Markdown without caret=\{false\}/,
  );
  assert.match(
    rules(scanSource(patternFile, `<StreamingText variant="blur-in" streaming={segments} />`))[0],
    /streams StreamingText without caret=\{false\}/,
  );
});

test("AI Pattern demos reject typewriter/caret variants and streaming Reasoning or Terminal", () => {
  assert.match(
    rules(scanSource(patternFile, `<StreamingText variant="typewriter" text="Hi" />`))[0],
    /variant="typewriter"/,
  );
  assert.match(
    rules(scanSource(patternFile, `<StreamingText variant="caret" text="Hi" />`))[0],
    /variant="caret"/,
  );
  assert.equal(
    scanSource(patternFile, `<Reasoning streaming={false}>Thinking</Reasoning>`).length,
    0,
  );
  assert.match(
    rules(scanSource(patternFile, `<Reasoning streaming={active}>Thinking</Reasoning>`))[0],
    /Reasoning without streaming=\{false\}/,
  );
  assert.equal(scanSource(patternFile, `<Terminal streaming={false} lines={lines} />`).length, 0);
  assert.match(
    rules(scanSource(patternFile, `<Terminal streaming={visible} lines={lines} />`))[0],
    /streams Terminal output with a caret/,
  );
});

test("caret rules apply only to AI Pattern demos", () => {
  assert.equal(
    scanSource(
      "packages/react/src/components/Markdown/Markdown.demo.tsx",
      `<Markdown streaming>Hi</Markdown>`,
    ).length,
    0,
  );
});
