import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Plan } from "./Plan";

const ITEMS = [
  { id: "read", title: "Read the sync hook", status: "done" as const },
  { id: "edit", title: "Add a retry button", status: "running" as const },
  { id: "test", title: "Run the sync tests", status: "queued" as const },
];

describe("Plan", () => {
  it("renders an ordered plan with per-step status and a progress summary", () => {
    const { container } = render(<Plan label="Refactor steps" items={ITEMS} />);

    expect(screen.getByText("1 of 3 steps done")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Refactor steps" });
    expect(list.tagName).toBe("OL");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    const edit = screen.getByText("Add a retry button").closest("li");
    expect(edit).toHaveAttribute("data-status", "running");
    const trigger = screen.getByRole("button", { name: /Plan/i });
    expect(trigger).toHaveAccessibleName(/Running/);
    expect(trigger.querySelector(".bds-chat-shimmer-text")).toHaveClass(
      "motion-safe:animate-chat-shimmer",
      "motion-reduce:animate-none",
    );
    expect(container.querySelector(".rounded-full")).toBeNull();
    expect(container.querySelectorAll("[data-plan-step] [data-tool-status-mark]")).toHaveLength(3);
  });

  it("derives an error state, accepts a localized summary, and collapses from the keyboard", async () => {
    render(
      <Plan
        label="Deploy steps"
        heading="Release plan"
        summary="1 of 2 steps done · 1 failed"
        items={[
          { id: "read", title: "Read settings", status: "done" },
          { id: "test", title: "Run checks", status: "error" },
        ]}
      />,
    );

    expect(screen.getByText("1 of 2 steps done · 1 failed")).toBeInTheDocument();
    const trigger = screen.getByRole("button", { name: /Release plan/i });
    expect(trigger).toHaveAccessibleName(/Error/);
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(screen.queryByText("Read settings")).not.toBeInTheDocument());
  });

  it("supports controlled expansion", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Plan label="Steps" items={ITEMS} open={false} onOpenChange={onOpenChange} />,
    );
    expect(screen.queryByText("Read the sync hook")).not.toBeInTheDocument();
    rerender(<Plan label="Steps" items={ITEMS} open onOpenChange={onOpenChange} />);
    expect(screen.getByText("Read the sync hook")).toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Plan
        label="Refactor steps"
        items={[
          { id: "read", title: "Read the sync hook", description: "12 lines", status: "done" },
          { id: "edit", title: "Add a retry button", status: "running" },
          { id: "test", title: "Run the sync tests", status: "queued" },
        ]}
      />,
    );

    await expectNoA11yViolations(container);
  });
});
