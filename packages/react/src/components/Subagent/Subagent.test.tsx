import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Subagent } from "./Subagent";

describe("Subagent", () => {
  it("renders a flat Trace row with a fork icon and collapsed detail", async () => {
    const { container } = render(
      <Subagent title="Audit auth" status="running" meta="Explore agent">
        <p>Child work log</p>
      </Subagent>,
    );

    const trigger = screen.getByRole("button", { name: /Audit auth/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAccessibleName(/Running/);
    expect(screen.queryByText("Child work log")).not.toBeInTheDocument();
    expect(container.querySelector("[data-subagent]")).toHaveAttribute("data-status", "running");
    expect(container.querySelector("[data-subagent] svg")).toBeInTheDocument();
    expect(container.querySelector(".rounded-full")).toBeNull();

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Child work log")).toBeVisible();
  });

  it("supports controlled expansion and ignores action nesting", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Subagent
        title="Audit auth"
        open={false}
        onOpenChange={onOpenChange}
        action={<button type="button">Open thread</button>}
      >
        <p>Detail</p>
      </Subagent>,
    );
    expect(screen.queryByText("Detail")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open thread" })).toBeInTheDocument();

    rerender(
      <Subagent title="Audit auth" open onOpenChange={onOpenChange}>
        <p>Detail</p>
      </Subagent>,
    );
    expect(screen.getByText("Detail")).toBeVisible();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Subagent title="Audit auth" status="done" meta="Explore agent" defaultOpen>
        <p>Done</p>
      </Subagent>,
    );
    await expectNoA11yViolations(container);
  });
});
