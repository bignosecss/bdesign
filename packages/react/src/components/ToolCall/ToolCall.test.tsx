import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ToolCall } from "./ToolCall";

describe("ToolCall", () => {
  it("toggles a tool call with the keyboard and removes the panel when closed", async () => {
    render(
      <ToolCall title="Searched the web" status="done" meta="12 results">
        <p>Three sources</p>
      </ToolCall>,
    );

    const trigger = screen.getByRole("button", { name: /Searched the web/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Three sources")).not.toBeInTheDocument();

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Three sources")).toBeInTheDocument();

    await userEvent.keyboard(" ");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(screen.queryByText("Three sources")).not.toBeInTheDocument());
  });

  it("supports controlled open state and reports changes", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <ToolCall title="Searched the web" open={false} onOpenChange={onOpenChange}>
        <p>Evidence</p>
      </ToolCall>,
    );

    await userEvent.click(screen.getByRole("button", { name: /Searched the web/i }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText("Evidence")).not.toBeInTheDocument();

    rerender(
      <ToolCall title="Searched the web" open onOpenChange={onOpenChange}>
        <p>Evidence</p>
      </ToolCall>,
    );
    expect(screen.getByText("Evidence")).toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <ToolCall title="Searched the web" status="done" defaultOpen>
        <p>Three sources</p>
      </ToolCall>,
    );

    await expectNoA11yViolations(container);
  });
});
