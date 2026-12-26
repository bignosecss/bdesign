import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Chat } from "./Chat";

type ObserverRecord = {
  callback: ResizeObserverCallback;
  observe: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
};

function stubResizeObserver() {
  const records: ObserverRecord[] = [];
  class MockResizeObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    constructor(callback: ResizeObserverCallback) {
      records.push({ callback, observe: this.observe, disconnect: this.disconnect });
    }
  }
  vi.stubGlobal("ResizeObserver", MockResizeObserver);
  return records;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Chat", () => {
  it("renders the layout root", () => {
    render(
      <Chat data-testid="chat-root">
        <p>Conversation</p>
      </Chat>,
    );

    expect(screen.getByTestId("chat-root")).toHaveClass("flex", "min-h-0", "flex-col");
  });

  it("forwards props and stacks a composer after children by default", () => {
    const { rerender } = render(
      <Chat aria-label="Conversation" className="h-64">
        <p>Transcript</p>
      </Chat>,
    );

    const root = screen.getByLabelText("Conversation");
    expect(root).toHaveClass("h-64", "font-sans");
    expect(root).toHaveTextContent("Transcript");
    expect(root).not.toHaveClass("relative");

    rerender(
      <Chat aria-label="Conversation" className="h-64" composer={<p>Composer</p>}>
        <p>Transcript</p>
      </Chat>,
    );

    expect(root).not.toHaveClass("relative");
    expect(root.querySelector('[data-part="composer-lane"]')).toBeNull();
    expect(root.style.getPropertyValue("--chat-composer-inset")).toBe("");
    const transcript = screen.getByText("Transcript");
    const composer = screen.getByText("Composer");
    expect(
      transcript.compareDocumentPosition(composer) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("overlays the composer, publishes its measured height, and cleans up the observer", () => {
    const observers = stubResizeObserver();
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue({ height: 0 } as DOMRect);

    const { unmount } = render(
      <Chat
        data-testid="chat-root"
        style={{ height: 320 }}
        composer={<div data-testid="composer">Composer</div>}
        composerPlacement="overlay"
      >
        <p>Transcript</p>
      </Chat>,
    );

    const root = screen.getByTestId("chat-root");
    const lane = root.querySelector('[data-part="composer-lane"]') as HTMLElement;

    expect(root).toHaveClass("relative");
    expect(root.style.height).toBe("320px");
    expect(root.style.getPropertyValue("--chat-composer-inset")).toBe("0px");
    expect(lane).toHaveClass("pointer-events-none", "absolute", "inset-x-0", "bottom-0", "z-20");
    expect(screen.getByTestId("composer").parentElement).toHaveClass("pointer-events-auto");
    expect(observers).toHaveLength(1);
    expect(observers[0]?.observe).toHaveBeenCalledWith(lane);

    const transcript = screen.getByText("Transcript");
    expect(
      transcript.compareDocumentPosition(lane) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    rectSpy.mockReturnValue({ height: 132 } as DOMRect);
    act(() => {
      observers[0]?.callback([], observers[0] as unknown as ResizeObserver);
    });
    expect(root.style.getPropertyValue("--chat-composer-inset")).toBe("132px");

    unmount();
    expect(observers[0]?.disconnect).toHaveBeenCalled();
  });

  it("measures immediately when ResizeObserver is unavailable", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      height: 84.4,
    } as DOMRect);

    render(
      <Chat data-testid="chat-root" composer={<div>Composer</div>} composerPlacement="overlay">
        <p>Transcript</p>
      </Chat>,
    );

    expect(screen.getByTestId("chat-root").style.getPropertyValue("--chat-composer-inset")).toBe(
      "84px",
    );
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Chat>
        <p>Conversation</p>
      </Chat>,
    );

    await expectNoA11yViolations(container);
  });

  it("has no serious accessibility violations with an overlayed composer", async () => {
    const { container } = render(
      <Chat composerPlacement="overlay" composer={<button type="button">Send</button>}>
        <div role="region" aria-label="Conversation">
          Conversation
        </div>
      </Chat>,
    );

    await expectNoA11yViolations(container);
  });
});
