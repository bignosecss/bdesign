import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { WorkLog } from "./WorkLog";

function ToggleTarget() {
  return <button type="button">Focus inside work log</button>;
}

describe("WorkLog", () => {
  it("opens while running and collapses automatically when it becomes done", async () => {
    const { container, rerender } = render(
      <WorkLog status="running" title="Running tests">
        <p>Running pnpm test</p>
      </WorkLog>,
    );

    const trigger = screen.getByRole("button", { name: "Running tests" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAccessibleName("Running tests");
    expect(screen.getByText("Running pnpm test")).toBeInTheDocument();
    expect(container.querySelector("[data-worklog]")).toHaveAttribute("data-status", "running");
    expect(container.querySelector("[data-worklog] [data-tool-status-mark]")).toBeNull();

    rerender(
      <WorkLog status="done" title="Worked for 3s" meta="2 thoughts">
        <p>Running pnpm test</p>
      </WorkLog>,
    );

    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(screen.queryByText("Running pnpm test")).not.toBeInTheDocument());
    expect(screen.getByText("2 thoughts")).toBeVisible();
  });

  it("keeps manually toggled and focused work open when it becomes done", async () => {
    const { rerender } = render(
      <WorkLog status="running" title="Running tests">
        <p>Running pnpm test</p>
        <ToggleTarget />
      </WorkLog>,
    );

    const trigger = screen.getByRole("button", { name: "Running tests" });
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    rerender(
      <WorkLog status="done" title="Worked for 3s">
        <p>Running pnpm test</p>
        <ToggleTarget />
      </WorkLog>,
    );
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(screen.queryByText("Running pnpm test")).not.toBeInTheDocument());

    rerender(
      <WorkLog status="running" title="Running tests">
        <p>Running pnpm test</p>
        <ToggleTarget />
      </WorkLog>,
    );
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(screen.getByRole("button", { name: "Focus inside work log" }));
    rerender(
      <WorkLog status="done" title="Worked for 3s">
        <p>Running pnpm test</p>
        <ToggleTarget />
      </WorkLog>,
    );
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Running pnpm test")).toBeInTheDocument();
  });

  it("stays open and static for error and stopped unless children are absent", () => {
    const { rerender, container } = render(
      <WorkLog status="error" title="Failed after 2s" meta="1 failed">
        <p>Test output</p>
      </WorkLog>,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("Test output")).toBeInTheDocument();
    expect(container.querySelector("[data-worklog]")).toHaveAttribute("data-status", "error");
    expect(container.querySelector("[data-worklog]")).toHaveAttribute("data-open", "true");

    rerender(
      <WorkLog status="stopped" title="Stopped after 2s">
        <p>Partial output</p>
      </WorkLog>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("Partial output")).toBeInTheDocument();
  });

  it("supports controlled open, announcements, and no body", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <WorkLog
        status="done"
        title="Worked for 3s"
        open={false}
        onOpenChange={onOpenChange}
        announcement="Completed"
      >
        <p>Details</p>
      </WorkLog>,
    );

    expect(screen.getByText("Completed")).toHaveClass("sr-only");
    const trigger = screen.getByRole("button", { name: "Worked for 3s" });
    await userEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText("Details")).not.toBeInTheDocument();

    rerender(
      <WorkLog status="done" title="Worked for 3s" open onOpenChange={onOpenChange}>
        <p>Details</p>
      </WorkLog>,
    );
    expect(screen.getByText("Details")).toBeInTheDocument();

    rerender(<WorkLog status="done" title="Worked for 3s" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("Worked for 3s")).toBeVisible();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <WorkLog status="running" title="Running tests" meta="2s" announcement="Started">
          <p>Running pnpm test</p>
        </WorkLog>
        <WorkLog status="error" title="Failed" defaultOpen>
          <p>Error detail</p>
        </WorkLog>
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
