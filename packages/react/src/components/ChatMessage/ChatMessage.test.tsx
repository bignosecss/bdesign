import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "../Button/Button";
import { ChatMessage } from "./ChatMessage";

describe("ChatMessage", () => {
  it("names every message group by sender", () => {
    render(
      <>
        <ChatMessage from="user">Question</ChatMessage>
        <ChatMessage from="assistant">Answer</ChatMessage>
        <ChatMessage from="system">Context</ChatMessage>
      </>,
    );

    expect(screen.getByRole("group", { name: "User message" })).toHaveTextContent("Question");
    expect(screen.getByRole("group", { name: "Assistant message" })).toHaveTextContent("Answer");
    expect(screen.getByRole("group", { name: "System message" })).toHaveTextContent("Context");
  });

  it("supports a controlled actions disclosure", () => {
    const { rerender } = render(
      <ChatMessage from="assistant" actions={<Button>Copy</Button>} actionsOpen={false}>
        Answer
      </ChatMessage>,
    );

    const actions = screen.getByRole("button", { name: "Copy" }).parentElement;
    expect(actions).toHaveAttribute("inert");

    rerender(
      <ChatMessage from="assistant" actions={<Button>Copy</Button>} actionsOpen>
        Answer
      </ChatMessage>,
    );
    expect(actions).not.toHaveAttribute("inert");
  });

  it("keeps message actions inert until hover or keyboard focus", async () => {
    render(
      <ChatMessage from="assistant" actions={<Button>Copy</Button>} label="Assistant answer">
        Battery life is the strongest angle.
      </ChatMessage>,
    );

    const group = screen.getByRole("group", { name: "Assistant answer" });
    const actions = screen.getByRole("button", { name: "Copy" }).parentElement;
    expect(actions).toHaveAttribute("inert");

    await userEvent.hover(group);
    expect(actions).not.toHaveAttribute("inert");
    await userEvent.unhover(group);
    expect(actions).toHaveAttribute("inert");

    await userEvent.tab();
    expect(group).toHaveFocus();
    expect(actions).not.toHaveAttribute("inert");
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Copy" })).toHaveFocus();
  });

  it("marks streaming messages busy and keeps partial text with retry on error", async () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <ChatMessage from="assistant" state="streaming">
        Partial answer
      </ChatMessage>,
    );

    expect(
      screen.getByRole("group", { name: "Assistant message" }).querySelector("[aria-busy]"),
    ).toHaveAttribute("aria-busy", "true");

    rerender(
      <ChatMessage from="assistant" state="error" onRetry={onRetry}>
        Battery life is the strongest angle.
      </ChatMessage>,
    );

    expect(screen.getByText("Battery life is the strongest angle.")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Response failed");
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <ChatMessage from="user">Question</ChatMessage>
        <ChatMessage
          from="assistant"
          actions={<Button size="sm">Copy</Button>}
          label="Assistant answer"
        >
          Answer
        </ChatMessage>
        <ChatMessage from="assistant" state="error" onRetry={() => {}}>
          Partial answer
        </ChatMessage>
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
