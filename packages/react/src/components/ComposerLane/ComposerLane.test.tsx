import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ComposerLane } from "./ComposerLane";

describe("ComposerLane", () => {
  it("renders a transparent lane marker with rail flags", () => {
    render(
      <ComposerLane rail railEnd data-testid="lane">
        <button type="button">Send</button>
      </ComposerLane>,
    );

    const lane = screen.getByTestId("lane");
    expect(lane).toHaveAttribute("data-composer-lane", "");
    expect(lane).toHaveAttribute("data-part", "composer-lane-surface");
    expect(lane).toHaveAttribute("data-rail", "true");
    expect(lane).toHaveAttribute("data-rail-end", "true");
    expect(lane).toHaveClass("bds-composer-lane");
    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
  });

  it("merges consumer classes and omits absent rail flags", () => {
    render(
      <ComposerLane className="mx-auto max-w-sm" data-testid="lane">
        <span>Composer</span>
      </ComposerLane>,
    );

    const lane = screen.getByTestId("lane");
    expect(lane).toHaveClass("bds-composer-lane", "mx-auto", "max-w-sm");
    expect(lane).not.toHaveAttribute("data-rail");
    expect(lane).not.toHaveAttribute("data-rail-end");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <ComposerLane>
        <button type="button">Send</button>
      </ComposerLane>,
    );
    await expectNoA11yViolations(container);
  });
});
