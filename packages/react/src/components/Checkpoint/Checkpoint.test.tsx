import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Checkpoint } from "./Checkpoint";

describe("Checkpoint", () => {
  it("calls onRestore from the Restore button and shows the restored word", async () => {
    const onRestore = vi.fn();
    const { container, rerender } = render(
      <Checkpoint title="Checkpoint before editing files" meta="3 files" onRestore={onRestore} />,
    );

    expect(screen.getByText("Checkpoint before editing files")).toBeVisible();
    expect(screen.getByText("3 files")).toBeVisible();
    expect(container.querySelector("[data-checkpoint]")).toHaveAttribute("data-state", "saved");
    const restore = screen.getByRole("button", { name: "Restore" });
    expect(restore).toHaveClass("rounded-full");
    await userEvent.click(restore);
    expect(onRestore).toHaveBeenCalledTimes(1);

    rerender(
      <Checkpoint
        title="Checkpoint before editing files"
        meta="3 files"
        state="restored"
        onRestore={onRestore}
      />,
    );
    expect(screen.queryByRole("button", { name: "Restore" })).not.toBeInTheDocument();
    expect(screen.getByText("Restored")).toBeVisible();
    expect(container.querySelector("[data-checkpoint]")).toHaveAttribute("data-state", "restored");
  });

  it("renders a read-only row without onRestore and disables a busy restore", () => {
    const { rerender } = render(<Checkpoint title="Saved point" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    rerender(<Checkpoint title="Saved point" onRestore={vi.fn()} disabled />);
    expect(screen.getByRole("button", { name: "Restore" })).toBeDisabled();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Checkpoint title="Checkpoint before editing files" meta="3 files" onRestore={vi.fn()} />,
    );
    await expectNoA11yViolations(container);
  });
});
