import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Task, type TaskItem } from "./Task";

const ITEMS: TaskItem[] = [
  { id: "read", title: "Read the sync helper", status: "done", file: "src/lib/sync.ts" },
  {
    id: "test",
    title: "Add a regression test",
    status: "error",
    file: "src/lib/sync.test.ts",
    meta: "1 file",
  },
];

describe("Task", () => {
  it("shows heading, computed summary, file chips and collapse behavior", async () => {
    const { container } = render(
      <Task label="Refactor tasks" heading="Refactor sync pipeline" items={ITEMS} />,
    );

    const trigger = screen.getByRole("button", { name: /Refactor sync pipeline/ });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAccessibleName(/Error/);
    expect(trigger).toHaveTextContent("1 of 2 tasks done");
    expect(screen.getByRole("list", { name: "Refactor tasks" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("src/lib/sync.ts")).toBeInTheDocument();
    expect(container.querySelector('[data-task-item][data-status="error"]')).toHaveTextContent(
      "Add a regression test",
    );
    expect(container.querySelector("[data-task-file]")).toBeInTheDocument();

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("list", { name: "Refactor tasks" })).not.toBeInTheDocument();
  });

  it("supports controlled expansion and custom summary", () => {
    const onOpenChange = vi.fn();
    render(
      <Task
        label="Tasks"
        heading="Checklist"
        summary="2/2 done"
        items={ITEMS.map((item) => ({ ...item, status: "done" as const }))}
        open={false}
        onOpenChange={onOpenChange}
      />,
    );
    expect(screen.getByText("2/2 done")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Tasks" })).not.toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Task label="Refactor tasks" heading="Refactor sync pipeline" items={ITEMS} />,
    );
    await expectNoA11yViolations(container);
  });
});
