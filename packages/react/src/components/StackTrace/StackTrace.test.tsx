import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { StackTrace, type StackFrame } from "./StackTrace";

const FRAMES: StackFrame[] = [
  { function: "retrySync", file: "src/lib/sync.ts", line: 42, column: 18 },
  { function: "runSync", file: "src/app.ts", line: 12 },
];

describe("StackTrace", () => {
  it("renders an error Trace row with expanded ordered frames and toggles them", async () => {
    render(
      <StackTrace
        label="Stack trace for sync"
        error="TypeError: sync is undefined"
        frames={FRAMES}
      />,
    );

    expect(screen.getByRole("group", { name: "Stack trace for sync" })).toBeInTheDocument();
    const trigger = screen.getByRole("button", { name: /TypeError: sync is undefined/ });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAccessibleName(/Error/);
    expect(screen.getByText("retrySync")).toBeInTheDocument();
    expect(screen.getByText(/src\/lib\/sync\.ts:42:18/)).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("retrySync")).not.toBeInTheDocument();
  });

  it("keeps action outside the trigger and supports custom meta", () => {
    const onOpenChange = vi.fn();
    render(
      <StackTrace
        label="Stack trace"
        error="Failed"
        frames={FRAMES}
        meta="2 frames"
        open={false}
        onOpenChange={onOpenChange}
        action={<button type="button">Copy trace</button>}
      />,
    );
    expect(screen.getByText("2 frames")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy trace" })).toBeInTheDocument();
    expect(screen.queryByText("retrySync")).not.toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <StackTrace label="Stack trace for sync" error="TypeError" frames={FRAMES} />,
    );
    await expectNoA11yViolations(container);
  });
});
