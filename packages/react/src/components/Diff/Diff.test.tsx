import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Diff, type DiffLine } from "./Diff";

const LINES: DiffLine[] = [
  { type: "context", oldLine: 1, newLine: 1, content: "const ready = true;" },
  { type: "removed", oldLine: 2, content: "return false;" },
  { type: "added", newLine: 2, content: "return ready;" },
];

describe("Diff", () => {
  it("renders path header, line numbers, semantic row tones and assistive prefixes", () => {
    const { container } = render(
      <Diff label="Change in app.tsx" path="app.tsx" meta="+1 −1" lines={LINES} />,
    );

    expect(screen.getByRole("group", { name: "Change in app.tsx" })).toBeInTheDocument();
    expect(screen.getByText("app.tsx")).toBeInTheDocument();
    expect(screen.getByText("+1 −1")).toBeInTheDocument();
    const added = container.querySelector('[data-diff-line="added"]');
    const removed = container.querySelector('[data-diff-line="removed"]');
    expect(added).toHaveClass("bg-success-container");
    expect(removed).toHaveClass("bg-error-container");
    expect(added).toHaveTextContent("Added: return ready;");
    expect(removed).toHaveTextContent("Removed: return false;");
    expect(added?.querySelector("[aria-hidden=true]")).toBeInTheDocument();
  });

  it("omits the header when path and meta are absent", () => {
    const { container } = render(<Diff label="Patch" lines={LINES} />);
    expect(container.querySelector("[data-diff-path]")).not.toBeInTheDocument();
    expect(container.querySelectorAll("[data-diff-line]")).toHaveLength(3);
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Diff label="Patch" path="app.tsx" lines={LINES} />);
    await expectNoA11yViolations(container);
  });
});
