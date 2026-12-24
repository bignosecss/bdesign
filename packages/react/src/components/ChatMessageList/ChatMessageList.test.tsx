import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ChatMessage } from "../ChatMessage/ChatMessage";
import { ChatMessageList } from "./ChatMessageList";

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

function prepareScrollRegion(region: HTMLElement) {
  let scrollTop = 0;
  Object.defineProperty(region, "scrollHeight", { configurable: true, value: 400 });
  Object.defineProperty(region, "clientHeight", { configurable: true, value: 100 });
  Object.defineProperty(region, "scrollTop", {
    configurable: true,
    get: () => scrollTop,
    set: (value: number) => {
      scrollTop = value;
    },
  });
  const scrollTo = vi.fn();
  Object.defineProperty(region, "scrollTo", { configurable: true, value: scrollTo });
  return {
    scrollTo,
    get scrollTop() {
      return scrollTop;
    },
    set scrollTop(value: number) {
      scrollTop = value;
    },
  };
}

afterEach(() => {
  mockReducedMotion(false);
  vi.useRealTimers();
});

describe("ChatMessageList", () => {
  it("exposes the message list as a labelled scroll region", () => {
    render(
      <ChatMessageList label="Conversation messages">
        <ChatMessage from="assistant">Hello</ChatMessage>
      </ChatMessageList>,
    );

    const region = screen.getByRole("region", { name: "Conversation messages" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveClass("overflow-y-auto");
  });

  it("reveals Jump to latest after the reader scrolls away", () => {
    render(
      <ChatMessageList label="Conversation messages" stickToBottom>
        <ChatMessage from="assistant">Hello</ChatMessage>
      </ChatMessageList>,
    );

    const region = screen.getByRole("region", { name: "Conversation messages" });
    const state = prepareScrollRegion(region);

    const jump = screen.getByRole("button", { name: /jump to latest/i });
    expect(jump).toHaveAttribute("inert");

    fireEvent.scroll(region);
    expect(jump).not.toHaveAttribute("inert");

    fireEvent.click(jump);
    expect(state.scrollTo).toHaveBeenCalledWith({ top: 400, behavior: "smooth" });
    expect(jump).toHaveAttribute("inert");
  });

  it("keeps sticky rendering from cutting off a smooth Jump to latest", () => {
    const { rerender } = render(
      <ChatMessageList label="Conversation messages" stickToBottom>
        <ChatMessage from="assistant">Hello</ChatMessage>
      </ChatMessageList>,
    );

    const region = screen.getByRole("region", { name: "Conversation messages" });
    const state = prepareScrollRegion(region);
    fireEvent.scroll(region);

    const jump = screen.getByRole("button", { name: /jump to latest/i });
    expect(jump).not.toHaveAttribute("inert");

    fireEvent.click(jump);
    expect(state.scrollTo).toHaveBeenCalledWith({ top: 400, behavior: "smooth" });
    // The render after clicking must not snap scrollTop and cancel the smooth scroll.
    expect(state.scrollTop).toBe(0);
    expect(jump).toHaveAttribute("inert");

    // Mid-flight scroll events must not re-arm the button.
    state.scrollTop = 140;
    fireEvent.scroll(region);
    expect(jump).toHaveAttribute("inert");

    // Arriving at the bottom re-pins the list for later renders.
    state.scrollTop = 300;
    fireEvent.scroll(region);
    expect(jump).toHaveAttribute("inert");

    rerender(
      <ChatMessageList label="Conversation messages" stickToBottom>
        <ChatMessage from="assistant">Updated</ChatMessage>
      </ChatMessageList>,
    );
    expect(state.scrollTop).toBe(400);
  });

  it("jumps instantly under reduced motion", () => {
    mockReducedMotion(true);
    render(
      <ChatMessageList label="Conversation messages" stickToBottom>
        <ChatMessage from="assistant">Hello</ChatMessage>
      </ChatMessageList>,
    );

    const region = screen.getByRole("region", { name: "Conversation messages" });
    const state = prepareScrollRegion(region);
    fireEvent.scroll(region);

    const jump = screen.getByRole("button", { name: /jump to latest/i });
    fireEvent.click(jump);
    expect(state.scrollTo).toHaveBeenCalledWith({ top: 400, behavior: "auto" });
    expect(state.scrollTop).toBe(400);
    expect(jump).toHaveAttribute("inert");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <ChatMessageList label="Conversation messages" stickToBottom className="h-48">
        <ChatMessage from="assistant">Hello</ChatMessage>
      </ChatMessageList>,
    );

    await expectNoA11yViolations(container);
  });
});
