import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Trace } from "./Trace";

describe("Trace", () => {
  it("renders flat rows with bare marks and shimmers only the running title", () => {
    const { container } = render(
      <div>
        <Trace title="Read the sync hook" status="done" meta="12 lines" />
        <Trace title="Running the sync tests" status="running" meta="2 suites" />
        <Trace title="Update the changelog" status="queued" />
        <Trace title="Failed step" status="error" />
      </div>,
    );

    expect(container.querySelectorAll("[data-tool-status-mark]")).toHaveLength(4);
    expect(container.querySelector(".rounded-full")).toBeNull();
    expect(container.querySelector("[data-trace]")).not.toHaveClass("rounded-lg");

    const running = container.querySelector('[data-trace][data-status="running"]');
    const runningTitle = running?.querySelector(".bds-chat-shimmer-text");
    expect(runningTitle).not.toBeNull();
    expect(runningTitle).toHaveClass(
      "motion-safe:animate-chat-shimmer",
      "motion-reduce:animate-none",
    );
    expect(running?.querySelector("svg")).toHaveClass(
      "motion-safe:animate-chat-spin",
      "motion-reduce:animate-none",
    );

    const done = container.querySelector('[data-trace][data-status="done"]');
    expect(done?.querySelector(".bds-chat-shimmer-text")).toBeNull();
    expect(done?.querySelector("[data-tool-status-mark] svg")).not.toBeNull();
  });

  it("uses a provided icon in place of the default status glyph", () => {
    render(
      <Trace
        title="Used 2 sources"
        status="done"
        icon={<svg data-testid="source-globe" viewBox="0 0 16 16" aria-hidden="true" />}
      />,
    );

    expect(screen.getByTestId("source-globe")).toBeInTheDocument();
    expect(document.querySelector("[data-tool-status-mark]")).toBeNull();
  });

  it("expands and collapses its body from the keyboard", async () => {
    const { container } = render(
      <Trace title="Read the sync hook" status="done" meta="12 lines">
        <p>Reuses the retry callback.</p>
      </Trace>,
    );

    const trigger = screen.getByRole("button", { name: /Read the sync hook/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Reuses the retry callback.")).not.toBeInTheDocument();

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Reuses the retry callback.")).toBeInTheDocument();
    const body = container.querySelector("[data-trace-panel] > div");
    expect(body).toHaveClass("border-l", "border-border-default", "pl-3");
    expect(body).not.toHaveClass("border-t");

    await userEvent.keyboard(" ");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(screen.queryByText("Reuses the retry callback.")).not.toBeInTheDocument(),
    );
  });

  it("renders a non-collapsible step with a separate action and controlled state", async () => {
    const onOpenChange = vi.fn();
    const onCopy = vi.fn();
    const { rerender } = render(
      <Trace
        title="Terminal"
        status="running"
        meta="Running"
        open={false}
        onOpenChange={onOpenChange}
        action={<button onClick={onCopy}>Copy command</button>}
      >
        <p>Output</p>
      </Trace>,
    );

    const trigger = screen.getByRole("button", { name: /Terminal/i });
    expect(trigger).toHaveAccessibleName(/Running/);
    expect(screen.getByRole("button", { name: "Copy command" })).toBeVisible();
    await userEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    await userEvent.click(screen.getByRole("button", { name: "Copy command" }));
    expect(onCopy).toHaveBeenCalledOnce();

    rerender(
      <Trace title="Terminal" status="running" open onOpenChange={onOpenChange}>
        <p>Output</p>
      </Trace>,
    );
    expect(screen.getByText("Output")).toBeInTheDocument();
  });

  it("renders a static shell when collapsible is false", () => {
    render(
      <Trace title="Plan" status="done" collapsible={false}>
        <p>Static body</p>
      </Trace>,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("Static body")).toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <Trace title="Read the sync hook" status="done" defaultOpen>
          <p>Evidence</p>
        </Trace>
        <Trace title="Running tests" status="running" />
        <Trace title="Failed step" status="error" collapsible={false}>
          <p>Error detail</p>
        </Trace>
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
