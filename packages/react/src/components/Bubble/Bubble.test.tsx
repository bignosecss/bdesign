import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Bubble } from "./Bubble";

describe("Bubble", () => {
  it("renders the raised user surface by default and the outlined surface on request", () => {
    const { rerender } = render(<Bubble>Question</Bubble>);
    const bubble = screen.getByText("Question");
    expect(bubble.className).toContain("max-w-80");
    expect(bubble.className).toContain("rounded-lg");
    expect(bubble.className).toContain("bg-surface-raised");
    expect(bubble.className).not.toContain("border-border-default");

    rerender(<Bubble variant="outlined">Question</Bubble>);
    expect(bubble.className).toContain("border-border-default");
    expect(bubble.className).toContain("bg-surface-default");
    expect(bubble.className).not.toContain("bg-surface-raised");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <Bubble>Question</Bubble>
        <Bubble variant="outlined">Follow-up</Bubble>
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
