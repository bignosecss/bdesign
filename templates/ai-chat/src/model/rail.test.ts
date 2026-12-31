import { describe, expect, it } from "vitest";
import type { ChatMessage } from "./types";
import { buildRailItems, resolveActiveRailIndex, resolveTranscriptTopInset } from "./rail";

function message(partial: Partial<ChatMessage> & Pick<ChatMessage, "id" | "role">): ChatMessage {
  return {
    text: "",
    status: "complete",
    createdAt: 0,
    ...partial,
  };
}

describe("buildRailItems", () => {
  it("creates one item per user turn with a plain-text assistant preview", () => {
    const items = buildRailItems(
      [
        message({ id: "u1", role: "user", text: "Summarise the research" }),
        message({
          id: "a1",
          role: "assistant",
          text: "## Digest\n\n**Retention** rose 4.2%[1](citation:digest).\n\n```ts\nconst x = 1;\n```",
        }),
        message({ id: "u2", role: "user", text: "Which signal first?" }),
        message({ id: "a2", role: "assistant", text: "Start with **activation**." }),
      ],
      "User message",
    );

    expect(items).toEqual([
      { id: "u1", user: "Summarise the research", assistant: "Digest Retention rose 4.2%." },
      { id: "u2", user: "Which signal first?", assistant: "Start with activation." },
    ]);
  });

  it("falls back to attachment names for attachment-only user turns", () => {
    const items = buildRailItems(
      [message({ id: "u1", role: "user", attachments: ["brief.pdf", "notes.md"] })],
      "Attachments",
    );
    expect(items[0]?.user).toBe("brief.pdf, notes.md");
  });
});

describe("resolveTranscriptTopInset", () => {
  it("sums scrollport and column padding and ignores invalid values", () => {
    expect(resolveTranscriptTopInset(8, 64)).toBe(72);
    expect(resolveTranscriptTopInset(Number.NaN, 64)).toBe(64);
    expect(resolveTranscriptTopInset(8, -4)).toBe(8);
  });
});

describe("resolveActiveRailIndex", () => {
  it("marks the newest turn active at the bottom of the transcript", () => {
    expect(resolveActiveRailIndex([-200, 400], 0, 10)).toBe(1);
  });

  it("picks the last turn whose top crossed the transcript top inset", () => {
    expect(resolveActiveRailIndex([-300, -40, 180], 0, 900)).toBe(1);
    expect(resolveActiveRailIndex([-300, 20, 180], 0, 900)).toBe(1);
    expect(resolveActiveRailIndex([-300, 72, 180], 0, 900)).toBe(1);
    expect(resolveActiveRailIndex([-300, 73, 180], 0, 900)).toBe(0);
    expect(resolveActiveRailIndex([10, 400], 0, 900)).toBe(0);
    expect(resolveActiveRailIndex([], 0, 900)).toBe(0);
  });

  it("honors an explicit top inset and stick threshold", () => {
    expect(resolveActiveRailIndex([-300, 20, 180], 0, 900, 40, 24)).toBe(1);
    expect(resolveActiveRailIndex([-300, 25, 180], 0, 900, 40, 24)).toBe(0);
    expect(resolveActiveRailIndex([-300, 20, 180], 0, 40)).toBe(2);
  });
});
