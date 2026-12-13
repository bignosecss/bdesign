import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Skeleton } from "./Skeleton";

describe("Skeleton", () => {
  it("is decorative for every shape role", () => {
    const { container, rerender } = render(<Skeleton variant="text" />);
    const text = container.querySelector("[data-variant]");
    expect(text).toHaveAttribute("aria-hidden", "true");
    expect(text).toHaveClass("h-2", "rounded-full");

    rerender(<Skeleton variant="block" />);
    expect(container.querySelector("[data-variant]")).toHaveAttribute("data-variant", "block");
    expect(container.querySelector("[data-variant]")).toHaveClass("h-16", "rounded-md");

    rerender(<Skeleton variant="circle" />);
    expect(container.querySelector("[data-variant]")).toHaveClass("size-10", "rounded-full");
  });

  it("stops the shimmer under reduced motion through motion-safe", () => {
    const { container } = render(<Skeleton variant="text" />);
    const skeleton = container.querySelector("[data-variant]");
    expect(skeleton?.className).toContain("motion-safe:animate-chat-skeleton");
    expect(skeleton?.className).toContain("motion-reduce:animate-none");
    expect(skeleton?.className).toContain("motion-reduce:bg-none");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <Skeleton variant="circle" />
        <Skeleton variant="text" />
        <Skeleton variant="block" />
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
