import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { StreamingText } from "./StreamingText";

afterEach(() => {
  vi.useRealTimers();
});

describe("StreamingText", () => {
  it("fades new blocks, shows the caret only while streaming, and flashes markdown", () => {
    const { container, rerender } = render(
      <StreamingText variant="fade" blocks={["First block", "Second block"]} />,
    );
    expect(container.textContent).toContain("First block");
    expect(container.textContent).toContain("Second block");
    expect(container.querySelectorAll("p")).toHaveLength(2);

    rerender(<StreamingText variant="caret" text="Streaming text" streaming />);
    expect(container.querySelector("[data-chat-caret]")).not.toBeNull();
    rerender(<StreamingText variant="caret" text="Streaming text" streaming={false} />);
    expect(container.querySelector("[data-chat-caret]")).toBeNull();

    rerender(
      <StreamingText
        variant="markdown"
        segments={[
          { id: "lead", content: "The angle is " },
          { id: "commit", content: "battery life", emphasis: true },
        ]}
      />,
    );
    const strong = container.querySelector("strong");
    expect(strong).toHaveTextContent("battery life");
    expect(strong).toHaveClass("bd-emphasis");
    expect(strong?.className).not.toMatch(/\btext-(?:headline|body|label|caption|code)-/);
  });

  it("reveals typewriter text at the tokenized cadence", async () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { container } = render(
      <StreamingText variant="typewriter" text="abc" onComplete={onComplete} />,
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
    const { container, rerender } = render(<StreamingText variant="typewriter" text="abc" />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(45);
    });
    expect(container.textContent).toBe("a");

    rerender(<StreamingText variant="typewriter" text="abc" playing={false} />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(container.textContent).toBe("a");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <StreamingText variant="fade" blocks={["First block", "Second block"]} />
        <StreamingText variant="caret" text="Streaming text" streaming />
        <StreamingText variant="markdown" segments={[{ id: "a", content: "Text" }]} />
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
