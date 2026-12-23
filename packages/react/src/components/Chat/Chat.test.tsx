import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Chat } from "./Chat";

describe("Chat", () => {
  it("renders the layout root", () => {
    render(
      <Chat data-testid="chat-root">
        <p>Conversation</p>
      </Chat>,
    );

    expect(screen.getByTestId("chat-root")).toHaveClass("flex", "min-h-0", "flex-col");
  });

  it("forwards props and composes children", () => {
    render(
      <Chat aria-label="Conversation" className="h-64">
        <p>Transcript</p>
      </Chat>,
    );

    const root = screen.getByLabelText("Conversation");
    expect(root).toHaveClass("h-64", "font-sans");
    expect(root).toHaveTextContent("Transcript");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Chat>
        <p>Conversation</p>
      </Chat>,
    );

    await expectNoA11yViolations(container);
  });
});
