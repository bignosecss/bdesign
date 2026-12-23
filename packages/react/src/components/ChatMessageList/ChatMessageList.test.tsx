import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ChatMessage } from "../ChatMessage/ChatMessage";
import { ChatMessageList } from "./ChatMessageList";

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
    Object.defineProperty(region, "scrollHeight", { configurable: true, value: 400 });
    Object.defineProperty(region, "clientHeight", { configurable: true, value: 100 });
    Object.defineProperty(region, "scrollTop", { configurable: true, writable: true, value: 0 });
    const scrollTo = vi.fn();
    Object.defineProperty(region, "scrollTo", { configurable: true, value: scrollTo });

    const jump = screen.getByRole("button", { name: /jump to latest/i });
    expect(jump).toHaveAttribute("inert");

    fireEvent.scroll(region);
    expect(jump).not.toHaveAttribute("inert");

    fireEvent.click(jump);
    expect(scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ top: 400, behavior: "smooth" }),
    );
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
