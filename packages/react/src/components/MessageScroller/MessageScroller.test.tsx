import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Message } from "../Message/Message";
import { MessageScroller } from "./MessageScroller";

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

function stubResizeObserver() {
  const callbacks: ResizeObserverCallback[] = [];
  class MockResizeObserver {
    constructor(callback: ResizeObserverCallback) {
      callbacks.push(callback);
    }
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  }
  vi.stubGlobal("ResizeObserver", MockResizeObserver);
  return {
    fire: () => {
      for (const callback of callbacks) callback([], {} as ResizeObserver);
    },
  };
}

afterEach(() => {
  mockReducedMotion(false);
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("MessageScroller", () => {
  it("exposes the message list as a labelled scroll region", () => {
    render(
      <MessageScroller label="Conversation messages">
        <Message from="assistant">Hello</Message>
      </MessageScroller>,
    );

    const region = screen.getByRole("region", { name: "Conversation messages" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveClass("overflow-y-auto");
  });

  it("reveals Jump to latest after the reader scrolls away", () => {
    render(
      <MessageScroller label="Conversation messages" stickToBottom>
        <Message from="assistant">Hello</Message>
      </MessageScroller>,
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
      <MessageScroller label="Conversation messages" stickToBottom>
        <Message from="assistant">Hello</Message>
      </MessageScroller>,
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
      <MessageScroller label="Conversation messages" stickToBottom>
        <Message from="assistant">Updated</Message>
      </MessageScroller>,
    );
    expect(state.scrollTop).toBe(400);
  });

  it("re-pins when content or the composer inset resizes while stuck", () => {
    const observer = stubResizeObserver();
    const { rerender } = render(
      <MessageScroller label="Conversation messages" stickToBottom>
        <Message from="assistant">Hello</Message>
      </MessageScroller>,
    );
    const region = screen.getByRole("region", { name: "Conversation messages" });
    const state = prepareScrollRegion(region);

    rerender(
      <MessageScroller label="Conversation messages" stickToBottom>
        <Message from="assistant">Hello again</Message>
      </MessageScroller>,
    );
    expect(state.scrollTop).toBe(400);

    // A late layout change (KaTeX, font load or a measured composer inset) can
    // grow the content without re-rendering MessageScroller.
    state.scrollTop = 120;
    observer.fire();
    expect(state.scrollTop).toBe(400);

    // Once the reader leaves the bottom, resize must not pull them back.
    state.scrollTop = 50;
    fireEvent.scroll(region);
    observer.fire();
    expect(state.scrollTop).toBe(50);
  });

  it("breaks stickiness on an upward scroll even within the bottom threshold", () => {
    const { rerender } = render(
      <MessageScroller label="Conversation messages" stickToBottom>
        <Message from="assistant">Hello</Message>
      </MessageScroller>,
    );
    const region = screen.getByRole("region", { name: "Conversation messages" });
    const state = prepareScrollRegion(region);

    rerender(
      <MessageScroller label="Conversation messages" stickToBottom>
        <Message from="assistant">Hello again</Message>
      </MessageScroller>,
    );
    expect(state.scrollTop).toBe(400);

    // An upward jump (for example from a message rail) starts inside the 40px threshold.
    state.scrollTop = 390;
    fireEvent.scroll(region);
    rerender(
      <MessageScroller label="Conversation messages" stickToBottom>
        <Message from="assistant">Hello once more</Message>
      </MessageScroller>,
    );
    expect(state.scrollTop).toBe(390);

    const jump = screen.getByRole("button", { name: /jump to latest/i });
    expect(jump).toHaveAttribute("inert");
  });

  it("jumps instantly under reduced motion", () => {
    mockReducedMotion(true);
    render(
      <MessageScroller label="Conversation messages" stickToBottom>
        <Message from="assistant">Hello</Message>
      </MessageScroller>,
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

  it("reserves the composer inset at the end of non-sticky content", () => {
    render(
      <MessageScroller label="Conversation messages">
        <Message from="assistant">Hello</Message>
      </MessageScroller>,
    );

    const region = screen.getByRole("region", { name: "Conversation messages" });
    expect(region.firstElementChild).toHaveClass("pb-[var(--chat-composer-inset,0px)]");
  });

  it("reserves only the composer inset for sticky content and lifts Jump to latest above it", () => {
    render(
      <MessageScroller label="Conversation messages" stickToBottom>
        <Message from="assistant">Hello</Message>
      </MessageScroller>,
    );

    const region = screen.getByRole("region", { name: "Conversation messages" });
    expect(region.firstElementChild).toHaveClass("pb-[var(--chat-composer-inset,0px)]");
    expect(region.firstElementChild?.className).not.toContain("3rem");
    const jump = screen.getByRole("button", { name: /jump to latest/i });
    expect(jump.parentElement).toHaveClass("bottom-[calc(var(--chat-composer-inset,0px)+0.5rem)]");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <MessageScroller label="Conversation messages" stickToBottom className="h-48">
        <Message from="assistant">Hello</Message>
      </MessageScroller>,
    );

    await expectNoA11yViolations(container);
  });
});
