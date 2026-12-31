import { describe, expect, it } from "vitest";
import { isUnclosedFenceSlice, isUnclosedMathSlice } from "./streaming-markdown";

describe("isUnclosedFenceSlice", () => {
  it("detects unclosed backtick and tilde fences", () => {
    expect(isUnclosedFenceSlice("```mermaid\nflowchart LR")).toBe(true);
    expect(isUnclosedFenceSlice("```mermaid\nflowchart LR\n```")).toBe(false);
    expect(isUnclosedFenceSlice("~~~ts\nconst a = 1")).toBe(true);
    expect(isUnclosedFenceSlice("~~~ts\nconst a = 1\n~~~")).toBe(false);
  });

  it("requires the closing fence to match the opening marker length", () => {
    expect(isUnclosedFenceSlice("````ts\n```\ncode")).toBe(true);
    expect(isUnclosedFenceSlice("````ts\n```\ncode\n````")).toBe(false);
  });

  it("handles container prefixes and ignores non-fence slices", () => {
    expect(isUnclosedFenceSlice("```ts\ncode\n  ```")).toBe(false);
    expect(isUnclosedFenceSlice("```ts\ncode\n> ```")).toBe(false);
    expect(isUnclosedFenceSlice("    indented code")).toBe(false);
    expect(isUnclosedFenceSlice("```")).toBe(true);
  });
});

describe("isUnclosedMathSlice", () => {
  it("detects unclosed display math", () => {
    expect(isUnclosedMathSlice("$$\n\\int_0^1")).toBe(true);
    expect(isUnclosedMathSlice("$$\n\\int_0^1\n$$")).toBe(false);
    expect(isUnclosedMathSlice("$$")).toBe(true);
    expect(isUnclosedMathSlice("$$\nx\n$$ trailing")).toBe(true);
  });

  it("handles longer fences, containers and trailing whitespace", () => {
    expect(isUnclosedMathSlice("$$$\nx\n$$")).toBe(true);
    expect(isUnclosedMathSlice("$$$\nx\n$$$")).toBe(false);
    expect(isUnclosedMathSlice("$$\n> x\n> $$")).toBe(false);
    expect(isUnclosedMathSlice("$$\n> x")).toBe(true);
    expect(isUnclosedMathSlice("$$\nx\n$$  ")).toBe(false);
  });
});
