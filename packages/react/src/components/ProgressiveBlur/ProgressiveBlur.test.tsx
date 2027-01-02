import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ProgressiveBlur } from "./ProgressiveBlur";

describe("ProgressiveBlur", () => {
  it("renders five decorative bands and a scrim at the requested edge", () => {
    render(<ProgressiveBlur edge="bottom" data-testid="blur" />);

    const blur = screen.getByTestId("blur");
    expect(blur).toHaveAttribute("aria-hidden", "true");
    expect(blur).toHaveAttribute("data-part", "progressive-blur");
    expect(blur).toHaveAttribute("data-edge", "bottom");
    expect(blur).toHaveClass("bds-progressive-blur");
    expect(blur.querySelectorAll('[data-part="progressive-blur-layer"]')).toHaveLength(5);
    expect(blur.querySelectorAll('[data-part="progressive-blur-scrim"]')).toHaveLength(1);
  });

  it("defaults to the top edge and merges className", () => {
    render(<ProgressiveBlur className="h-20" data-testid="blur" />);

    const blur = screen.getByTestId("blur");
    expect(blur).toHaveAttribute("data-edge", "top");
    expect(blur).toHaveAttribute("data-placement", "overlay");
    expect(blur).toHaveClass("bds-progressive-blur", "h-20");
  });

  it("exposes sticky placement for use inside a scroll container", () => {
    render(<ProgressiveBlur edge="bottom" placement="sticky" data-testid="blur" />);

    const blur = screen.getByTestId("blur");
    expect(blur).toHaveAttribute("data-edge", "bottom");
    expect(blur).toHaveAttribute("data-placement", "sticky");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <p>Content</p>
        <ProgressiveBlur />
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
