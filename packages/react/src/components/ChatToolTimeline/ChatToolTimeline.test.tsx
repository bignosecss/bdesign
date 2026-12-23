import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ChatToolTimeline } from "./ChatToolTimeline";

describe("ChatToolTimeline", () => {
  it("renders the tool timeline as an ordered rail", () => {
    render(
      <ChatToolTimeline
        label="Tool activity"
        heading="Running 2 tools"
        items={[
          { id: "one", title: "Searching", status: "done" },
          { id: "two", title: "Reading", status: "running" },
        ]}
      />,
    );

    expect(screen.getByText("Running 2 tools")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Tool activity" });
    expect(list.tagName).toBe("OL");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Searching").closest("li")).toHaveAttribute("data-status", "done");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <ChatToolTimeline
        label="Tool activity"
        items={[{ id: "one", title: "Searching", status: "running" }]}
      />,
    );

    await expectNoA11yViolations(container);
  });
});
