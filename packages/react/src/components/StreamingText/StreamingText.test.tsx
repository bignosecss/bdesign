import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { blurInDelays, segmentStreamingUnits } from "../../lib/streaming-blur";
import { expectNoA11yViolations } from "../../test/axe";
import { StreamingText } from "./StreamingText";

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

function blurSpans(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>("[data-stream-blur]"));
}

function unitSpans(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>("p > span:not([data-chat-caret])"));
}

afterEach(() => {
  mockReducedMotion(false);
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

  it("animates only newly arrived units with blur-in and keeps old units plain", () => {
    const { container, rerender } = render(
      <StreamingText variant="blur-in" text="Hello" streaming />,
    );

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["Hello"]);
    expect(blurSpans(container)[0]).toHaveClass("bds-chat-blur-in");
    expect(blurSpans(container)[0]).toHaveAttribute("data-stream-blur");
    expect(blurSpans(container)[0]?.style.getPropertyValue("--bds-chat-blur-delay")).toBe("0ms");
    expect(container.querySelector("[data-chat-caret]")).not.toBeNull();
    const firstUnit = unitSpans(container)[0];

    rerender(<StreamingText variant="blur-in" text="Hello world" streaming />);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["world"]);
    expect(blurSpans(container)[0]?.style.getPropertyValue("--bds-chat-blur-delay")).toBe("0ms");
    expect(container.textContent).toBe("Hello world");
    expect(unitSpans(container).map((span) => span.textContent)).toEqual(["Hello ", "world"]);
    // The existing unit keeps its DOM node and loses the blur marker.
    expect(unitSpans(container)[0]).toBe(firstUnit);
    expect(unitSpans(container)[0]).not.toHaveAttribute("data-stream-blur");
    expect(unitSpans(container)[0]).not.toHaveClass("bds-chat-blur-in");

    rerender(<StreamingText variant="blur-in" text="Hello world again" streaming />);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["again"]);
    expect(unitSpans(container).map((span) => span.textContent)).toEqual([
      "Hello ",
      "world ",
      "again",
    ]);
    expect(unitSpans(container)[1]).not.toHaveAttribute("data-stream-blur");
    expect(container.querySelector("[data-chat-caret]")).not.toBeNull();
  });

  it("staggers new units, compresses the step to the backlog cap, and floors it at 4ms", () => {
    const { container, rerender } = render(
      <StreamingText variant="blur-in" text="one two three" streaming />,
    );
    const delays = () =>
      blurSpans(container).map((span) =>
        Number.parseFloat(span.style.getPropertyValue("--bds-chat-blur-delay")),
      );

    expect(delays()).toEqual([0, 40, 80]);

    rerender(<StreamingText variant="blur-in" text="one two three four five six" streaming />);
    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["four ", "five ", "six"]);
    expect(delays()).toEqual([0, 40, 80]);

    expect(blurInDelays(0)).toEqual([]);
    expect(blurInDelays(1)).toEqual([0]);
    expect(blurInDelays(3)).toEqual([0, 40, 80]);
    const capped = blurInDelays(8);
    expect(capped).toHaveLength(8);
    expect(capped[capped.length - 1]).toBeLessThanOrEqual(320 - 150);
    expect(capped[1]! - capped[0]!).toBeLessThan(40);
    for (const count of [100, 500]) {
      const huge = blurInDelays(count);
      expect(huge).toHaveLength(count);
      expect(huge[huge.length - 1]).toBeLessThanOrEqual(320 - 150);
    }
  });

  it("segments Latin words and CJK graphemes", () => {
    expect(segmentStreamingUnits("Hello 世界").map((unit) => unit.text)).toEqual([
      "Hello ",
      "世",
      "界",
    ]);
    expect(segmentStreamingUnits("电池 life").map((unit) => unit.text)).toEqual([
      "电",
      "池 ",
      "life",
    ]);

    const { container, rerender } = render(
      <StreamingText variant="blur-in" text="你好世界" streaming />,
    );
    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["你", "好", "世", "界"]);
    expect(container.textContent).toBe("你好世界");

    rerender(<StreamingText variant="blur-in" text="你好世界 more" streaming />);
    expect(unitSpans(container).map((span) => span.textContent)).toEqual([
      "你",
      "好",
      "世",
      "界 ",
      "more",
    ]);
    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["more"]);
  });

  it("resets every unit when the streamed text is replaced", () => {
    const { container, rerender } = render(
      <StreamingText variant="blur-in" text="First" streaming />,
    );
    const firstUnit = unitSpans(container)[0];

    rerender(<StreamingText variant="blur-in" text="Brand new" streaming />);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["Brand ", "new"]);
    expect(
      blurSpans(container).map((span) => span.style.getPropertyValue("--bds-chat-blur-delay")),
    ).toEqual(["0ms", "40ms"]);
    expect(unitSpans(container)[0]).not.toBe(firstUnit);
  });

  it("renders plainly when streaming ends and never replays existing text", () => {
    const { container, rerender } = render(
      <StreamingText variant="blur-in" text="Hello" streaming />,
    );
    expect(blurSpans(container)).toHaveLength(1);

    rerender(<StreamingText variant="blur-in" text="Hello" streaming={false} />);
    expect(blurSpans(container)).toHaveLength(0);
    expect(container.querySelector(".bds-chat-blur-in")).toBeNull();
    expect(container.textContent).toBe("Hello");
    expect(container.querySelector("[data-chat-caret]")).toBeNull();

    rerender(<StreamingText variant="blur-in" text="Hello" streaming />);
    expect(blurSpans(container)).toHaveLength(0);

    rerender(<StreamingText variant="blur-in" text="Hello world" streaming />);
    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["world"]);
  });

  it("omits the blur-in caret when caret is false", () => {
    const { container } = render(
      <StreamingText variant="blur-in" text="Hello world" streaming caret={false} />,
    );

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["Hello ", "world"]);
    expect(container.querySelector("[data-chat-caret]")).toBeNull();
  });

  it("shows text immediately without blur under reduced motion", async () => {
    mockReducedMotion(true);
    const { container, rerender } = render(
      <StreamingText variant="blur-in" text="Hello world" streaming />,
    );

    await waitFor(() => expect(blurSpans(container)).toHaveLength(0));
    expect(container.querySelector(".bds-chat-blur-in")).toBeNull();
    expect(container.textContent).toBe("Hello world");
    expect(container.querySelector("[data-chat-caret]")).not.toBeNull();

    rerender(<StreamingText variant="blur-in" text="Hello world again" streaming />);
    expect(blurSpans(container)).toHaveLength(0);
    expect(container.textContent).toBe("Hello world again");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <StreamingText variant="fade" blocks={["First block", "Second block"]} />
        <StreamingText variant="caret" text="Streaming text" streaming />
        <StreamingText variant="blur-in" text="Streaming blur text" streaming />
        <StreamingText variant="markdown" segments={[{ id: "a", content: "Text" }]} />
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
