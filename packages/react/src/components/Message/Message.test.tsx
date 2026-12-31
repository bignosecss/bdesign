import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Bubble } from "../Bubble/Bubble";
import { Button } from "../Button/Button";
import { Message } from "./Message";

describe("Message", () => {
  it("names every message group by sender and leaves surfaces to the caller", () => {
    render(
      <>
        <Message from="user">
          <Bubble>Question</Bubble>
        </Message>
        <Message from="assistant">Answer</Message>
        <Message from="system">Context</Message>
      </>,
    );

    expect(screen.getByRole("group", { name: "User message" })).toHaveTextContent("Question");
    expect(screen.getByRole("group", { name: "Assistant message" })).toHaveTextContent("Answer");
    expect(screen.getByRole("group", { name: "System message" })).toHaveTextContent("Context");
    expect(screen.getByText("Question").className).toContain("bg-surface-raised");
    const assistantBody = screen
      .getByRole("group", { name: "Assistant message" })
      .querySelector("[data-message-body]");
    expect(assistantBody?.className).toContain("w-full");
    expect(assistantBody?.className).not.toContain("bg-surface-raised");
  });

  it("supports a controlled actions disclosure", () => {
    const { rerender } = render(
      <Message from="assistant" actions={<Button>Copy</Button>} actionsOpen={false}>
        Answer
      </Message>,
    );

    const actions = screen.getByRole("button", { name: "Copy" }).parentElement;
    expect(actions).toHaveAttribute("inert");
    expect(actions).toHaveClass("mt-2", "min-h-7");

    rerender(
      <Message from="assistant" actions={<Button>Copy</Button>} actionsOpen>
        Answer
      </Message>,
    );
    expect(actions).not.toHaveAttribute("inert");
  });

  it("keeps message actions inert until hover or keyboard focus", async () => {
    render(
      <Message from="assistant" actions={<Button>Copy</Button>} label="Assistant answer">
        Battery life is the strongest angle.
      </Message>,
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
      <Message from="assistant" state="streaming">
        Partial answer
      </Message>,
    );

    expect(
      screen.getByRole("group", { name: "Assistant message" }).querySelector("[aria-busy]"),
    ).toHaveAttribute("aria-busy", "true");

    rerender(
      <Message from="assistant" state="error" onRetry={onRetry}>
        Battery life is the strongest angle.
      </Message>,
    );

    expect(screen.getByText("Battery life is the strongest angle.")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Response failed");
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <Message from="user">
          <Bubble>Question</Bubble>
        </Message>
        <Message
          from="assistant"
          actions={<Button size="sm">Copy</Button>}
          label="Assistant answer"
        >
          Answer
        </Message>
        <Message from="assistant" state="error" onRetry={() => {}}>
          Partial answer
        </Message>
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
