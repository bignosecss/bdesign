import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ChatStreamingText } from "./ChatStreamingText";

afterEach(() => {
  vi.useRealTimers();
});

describe("ChatStreamingText", () => {
  it("fades new blocks, shows the caret only while streaming, and flashes markdown", () => {
    const { container, rerender } = render(
      <ChatStreamingText variant="fade" blocks={["First block", "Second block"]} />,
    );
    expect(container.textContent).toContain("First block");
    expect(container.textContent).toContain("Second block");
    expect(container.querySelectorAll("p")).toHaveLength(2);

    rerender(<ChatStreamingText variant="caret" text="Streaming text" streaming />);
    expect(container.querySelector("[data-chat-caret]")).not.toBeNull();
    rerender(<ChatStreamingText variant="caret" text="Streaming text" streaming={false} />);
    expect(container.querySelector("[data-chat-caret]")).toBeNull();

    rerender(
      <ChatStreamingText
        variant="markdown"
        segments={[
          { id: "lead", content: "The angle is " },
          { id: "commit", content: "battery life", emphasis: true },
        ]}
      />,
    );
    expect(container.querySelector("strong")).toHaveTextContent("battery life");
  });

  it("reveals typewriter text at the tokenized cadence", async () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { container } = render(
      <ChatStreamingText variant="typewriter" text="abc" onComplete={onComplete} />,
    );

    expect(container.textContent).toBe("");
    for (let step = 0; step < 3; step += 1) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(45);
      });
    }
    expect(container.textContent).toBe("abc");
    expect(onComplete).toHaveBeenCalled();
  });

  it("pauses the typewriter when playing is false without losing revealed text", async () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<ChatStreamingText variant="typewriter" text="abc" />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(45);
    });
    expect(container.textContent).toBe("a");

    rerender(<ChatStreamingText variant="typewriter" text="abc" playing={false} />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(container.textContent).toBe("a");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <ChatStreamingText variant="fade" blocks={["First block", "Second block"]} />
        <ChatStreamingText variant="caret" text="Streaming text" streaming />
        <ChatStreamingText variant="markdown" segments={[{ id: "a", content: "Text" }]} />
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
