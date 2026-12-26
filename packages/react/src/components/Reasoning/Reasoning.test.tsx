import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Reasoning } from "./Reasoning";

describe("Reasoning", () => {
  it("opens and closes the reasoning steps from the keyboard", async () => {
    render(
      <Reasoning
        title="Thinking through the fix"
        status="thinking"
        steps={[
          { id: "one", text: "Read the sync hook." },
          { id: "two", text: "Reuse the retry callback." },
        ]}
      />,
    );

    const trigger = screen.getByRole("button", { name: /Thinking through the fix/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAccessibleName(/Running/);
    expect(trigger.querySelector(".bds-chat-shimmer-text")).toHaveClass(
      "motion-safe:animate-chat-shimmer",
      "motion-reduce:animate-none",
    );
    expect(screen.queryByText("Read the sync hook.")).not.toBeInTheDocument();

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Read the sync hook.")).toBeInTheDocument();
    expect(screen.getByText("Reuse the retry callback.")).toBeInTheDocument();
    const list = screen.getByRole("list");
    expect(list).toHaveClass("list-none");
    expect(list).not.toHaveClass("list-decimal");
    expect(list.querySelectorAll("[data-reasoning-step]")).toHaveLength(2);
    expect(document.querySelector("[data-chat-caret]")).not.toBeNull();

    await userEvent.keyboard(" ");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(screen.queryByText("Read the sync hook.")).not.toBeInTheDocument());
  });

  it("renders free-form copy without a caret once done and supports controlled state", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Reasoning
        title="Thought for 4 seconds"
        status="done"
        open={false}
        onOpenChange={onOpenChange}
      >
        Reuse the existing retry callback.
      </Reasoning>,
    );

    expect(screen.queryByText("Reuse the existing retry callback.")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Thought for 4 seconds/i })).toHaveAccessibleName(
      /Done/,
    );
    expect(document.querySelector("[data-chat-caret]")).toBeNull();

    rerender(
      <Reasoning title="Thought for 4 seconds" status="done" open onOpenChange={onOpenChange}>
        Reuse the existing retry callback.
      </Reasoning>,
    );
    expect(screen.getByText("Reuse the existing retry callback.")).toBeInTheDocument();
  });

  it("shows the caret while streaming and exposes error status", () => {
    render(
      <Reasoning title="Reasoning failed" status="error" defaultOpen streaming={false}>
        Could not finish this step.
      </Reasoning>,
    );
    expect(document.querySelector("[data-chat-caret]")).toBeNull();

    render(
      <Reasoning title="Thinking" status="thinking" defaultOpen>
        Still reading the source.
      </Reasoning>,
    );
    expect(document.querySelector("[data-chat-caret]")).not.toBeNull();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <Reasoning
          title="Thinking through the fix"
          status="thinking"
          defaultOpen
          steps={[{ id: "one", text: "Read the sync hook." }]}
        />
        <Reasoning title="Thought for 3 seconds" status="done" defaultOpen>
          Reuse the existing retry callback.
        </Reasoning>
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
