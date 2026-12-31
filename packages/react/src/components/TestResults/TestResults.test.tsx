import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { TestResults } from "./TestResults";

const ITEMS = [
  { id: "retry", name: "retries a failed sync", status: "passed" as const, duration: "8ms" },
  {
    id: "banner",
    name: "renders a sync banner",
    status: "failed" as const,
    duration: "14ms",
    failure: "Expected “Saved”",
  },
  { id: "queue", name: "queues a follow-up", status: "running" as const },
  { id: "empty", name: "hides the banner", status: "skipped" as const },
];

describe("TestResults", () => {
  it("renders status icons, labels, durations and failure output", () => {
    const { container } = render(
      <TestResults
        label="Sync tests"
        heading="Sync tests"
        summary="1 passed · 1 failed"
        items={ITEMS}
      />,
    );

    expect(screen.getByRole("list", { name: "Sync tests" })).toBeInTheDocument();
    expect(screen.getByText("1 passed · 1 failed")).toBeInTheDocument();
    const failed = container.querySelector('[data-test-result="banner"]');
    expect(failed).toHaveAttribute("data-status", "failed");
    expect(failed).toHaveTextContent("Failed: ");
    expect(failed).toHaveTextContent("renders a sync banner");
    expect(failed).toHaveTextContent("14ms");
    expect(failed).toHaveTextContent("Expected “Saved”");
    const running = container.querySelector('[data-test-result="queue"]');
    expect(running?.querySelector('[class*="animate-chat-spin"]')).toHaveClass(
      "motion-safe:animate-chat-spin",
    );
    expect(container.querySelector('[data-test-result="retry"]')).toHaveTextContent("Passed: ");
    expect(container.querySelector('[data-test-result="retry"] svg')).toHaveClass(
      "text-content-tertiary",
    );
    expect(failed?.querySelector(".border-l")).toBeNull();
    expect(container.querySelector('[data-test-result="empty"]')).toHaveTextContent("Skipped: ");
  });

  it("omits the header when heading, summary and action are absent", () => {
    const { container } = render(
      <TestResults label="Sync tests" items={[{ id: "a", name: "runs", status: "queued" }]} />,
    );
    expect(container.querySelector("[data-test-results] > ul")).toBeInTheDocument();
    expect(container.querySelector('[data-test-result="a"]')).toHaveTextContent("Queued");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <TestResults label="Sync tests" heading="Sync tests" summary="1 failed" items={ITEMS} />,
    );
    await expectNoA11yViolations(container);
  });
});
