import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ChatMessageRail, type ChatMessageRailItem } from "./ChatMessageRail";

const items: ChatMessageRailItem[] = [
  { id: "one", user: "First question", assistant: "First answer" },
  { id: "two", user: "Second question", assistant: "Second answer" },
  { id: "three", user: "Third question", assistant: "Third answer" },
  { id: "four", user: "Fourth question", assistant: "Fourth answer" },
  { id: "five", user: "Fifth question", assistant: "Fifth answer" },
];

function mockRailRect(button: HTMLElement, height = 100) {
  button.getBoundingClientRect = () =>
    ({
      top: 0,
      bottom: height,
      left: 0,
      right: 72,
      width: 72,
      height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
}

function getPreview(container: HTMLElement) {
  return container.querySelector<HTMLElement>("[data-chat-message-rail-preview]");
}

describe("ChatMessageRail", () => {
  it("selects the tick nearest the pointer Y and shows its preview", () => {
    const { container } = render(
      <ChatMessageRail items={items} label="Conversation map" onJump={vi.fn()} />,
    );
    const button = screen.getByRole("button", { name: "Jump to message: First question" });
    mockRailRect(button, 100);

    fireEvent.mouseMove(button, { clientY: 60, buttons: 0 });

    expect(button).toHaveAccessibleName("Jump to message: Third question");
    const preview = getPreview(container);
    expect(preview).toHaveAttribute("data-state", "open");
    expect(preview).toHaveTextContent("Third question");
    expect(preview).toHaveTextContent("Third answer");
  });

  it("centers a strip, spaces five ticks by 8px, and rests at the short scale", () => {
    const { container } = render(
      <ChatMessageRail items={items} label="Conversation map" onJump={vi.fn()} />,
    );
    const strip = container.querySelector<HTMLElement>("[data-chat-message-rail-strip]");
    const tick = container.querySelector<HTMLElement>("[data-chat-message-rail-tick]");

    expect(strip?.style.height).toContain("32px");
    expect(strip?.className).toContain("top-1/2");
    expect(strip?.className).toContain("start-8");
    expect(strip?.className).toContain("w-10");
    expect(strip?.className).toContain("-translate-y-1/2");
    expect(tick).toHaveClass("scale-x-[0.333]");

    const button = screen.getByRole("button", { name: /Jump to message/ });
    mockRailRect(button, 100);
    fireEvent.mouseMove(button, { clientY: 1, buttons: 0 });
    expect(tick).toHaveClass("scale-x-100");
  });

  it("moves the preview with the keyboard and jumps on Enter or Space", () => {
    const onJump = vi.fn();
    const { container } = render(
      <ChatMessageRail items={items} label="Conversation map" onJump={onJump} />,
    );
    const button = screen.getByRole("button", { name: /Jump to message/ });

    button.focus();
    expect(button).toHaveAccessibleName("Jump to message: First question");

    fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(button).toHaveAccessibleName("Jump to message: Second question");

    fireEvent.keyDown(button, { key: "End" });
    expect(button).toHaveAccessibleName("Jump to message: Fifth question");

    fireEvent.keyDown(button, { key: "Enter" });
    expect(onJump).toHaveBeenCalledWith(items[4], 4);
    expect(getPreview(container)).toHaveAttribute("data-state", "closed");

    fireEvent.keyDown(button, { key: "Home" });
    fireEvent.keyDown(button, { key: " " });
    expect(onJump).toHaveBeenLastCalledWith(items[0], 0);
  });

  it("jumps to the clicked tick and clears the preview", () => {
    const onJump = vi.fn();
    const { container } = render(
      <ChatMessageRail items={items} label="Conversation map" onJump={onJump} />,
    );
    const button = screen.getByRole("button", { name: /Jump to message/ });
    mockRailRect(button, 100);

    fireEvent.click(button, { clientY: 50, detail: 1 });

    expect(onJump).toHaveBeenCalledOnce();
    expect(onJump).toHaveBeenCalledWith(items[2], 2);
    expect(getPreview(container)).toHaveAttribute("data-state", "closed");
  });

  it("marks the active viewport message without changing the hit target", () => {
    const { container } = render(
      <ChatMessageRail items={items} label="Conversation map" activeIndex={2} onJump={vi.fn()} />,
    );
    const ticks = container.querySelectorAll("[data-chat-message-rail-tick]");
    expect(ticks).toHaveLength(items.length);
    expect(ticks[2]).toHaveAttribute("data-active", "true");
    expect(ticks[0]).toHaveAttribute("data-active", "false");
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("clears the preview with Escape", () => {
    const { container } = render(
      <ChatMessageRail items={items} label="Conversation map" onJump={vi.fn()} />,
    );
    const button = screen.getByRole("button", { name: /Jump to message/ });
    button.focus();
    fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(getPreview(container)).toHaveAttribute("data-state", "open");

    fireEvent.keyDown(button, { key: "Escape" });
    expect(getPreview(container)).toHaveAttribute("data-state", "closed");
  });

  it("supports a controlled preview selection", () => {
    function Controlled({ onChange }: { onChange: (index: number | null) => void }) {
      const [previewIndex, setPreviewIndex] = useState<number | null>(0);
      return (
        <ChatMessageRail
          items={items}
          label="Conversation map"
          previewIndex={previewIndex}
          onPreviewIndexChange={(index) => {
            onChange(index);
            setPreviewIndex(index);
          }}
          onJump={vi.fn()}
        />
      );
    }

    const onChange = vi.fn();
    const { container } = render(<Controlled onChange={onChange} />);
    const button = screen.getByRole("button", { name: /Jump to message/ });

    expect(getPreview(container)).toHaveAttribute("data-state", "open");
    button.focus();
    fireEvent.keyDown(button, { key: "ArrowDown" });

    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(button).toHaveAccessibleName("Jump to message: Second question");

    fireEvent.keyDown(button, { key: "Escape" });
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(getPreview(container)).toHaveAttribute("data-state", "closed");
  });

  it("renders nothing when there is no message to compare", () => {
    const { container } = render(
      <ChatMessageRail items={items.slice(0, 1)} label="Conversation map" onJump={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <ChatMessageRail items={items} label="Conversation map" onJump={vi.fn()} />,
    );
    await expectNoA11yViolations(container);
  });
});
