import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ToolTimeline } from "./ToolTimeline";

describe("ToolTimeline", () => {
  it("renders the tool timeline as flat ordered rows with bare marks and title shimmer", () => {
    const { container } = render(
      <ToolTimeline
        label="Tool activity"
        heading="Running 2 tools"
        items={[
          { id: "one", title: "Searching", status: "done", meta: "12 results" },
          { id: "two", title: "Reading", status: "running" },
        ]}
      />,
    );

    expect(screen.getByText("Running 2 tools")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Tool activity" });
    expect(list.tagName).toBe("OL");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Searching").closest("li")).toHaveAttribute("data-status", "done");
    expect(container.querySelector(".w-px")).toBeNull();
    expect(container.querySelector(".rounded-full")).toBeNull();

    const runningRow = container.querySelector('li[data-status="running"]');
    const runningTitle = runningRow?.querySelector(".bds-chat-shimmer-text");
    expect(runningTitle).not.toBeNull();
    expect(runningTitle).toHaveClass(
      "motion-safe:animate-chat-shimmer",
      "motion-reduce:animate-none",
    );
    expect(runningRow?.querySelector("[data-tool-status-mark] svg")).toHaveClass(
      "motion-safe:animate-chat-spin",
      "motion-reduce:animate-none",
    );
    expect(runningRow).toHaveClass("motion-safe:animate-chat-row-in");
    expect(screen.getByText("12 results")).toBeVisible();
  });

  it("uses an item icon in place of the default status glyph", () => {
    const { container } = render(
      <ToolTimeline
        label="Tool activity"
        items={[
          {
            id: "search",
            title: "Searching",
            status: "running",
            icon: <svg data-testid="search-icon" viewBox="0 0 12 12" aria-hidden="true" />,
          },
        ]}
      />,
    );

    expect(screen.getByTestId("search-icon")).toBeInTheDocument();
    expect(container.querySelector("[data-tool-status-mark]")).toBeNull();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <ToolTimeline
        label="Tool activity"
        items={[{ id: "one", title: "Searching", status: "running" }]}
      />,
    );

    await expectNoA11yViolations(container);
  });
});
