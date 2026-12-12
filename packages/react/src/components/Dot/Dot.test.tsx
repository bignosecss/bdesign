import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Dot } from "./Dot";

describe("Dot", () => {
  it("is hidden from assistive tech by default", () => {
    const { container } = render(<Dot tone="success" />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("becomes an image when labelled", () => {
    render(<Dot tone="success" label="在线" />);
    expect(screen.getByRole("img", { name: "在线" })).toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Dot tone="error" label="异常" />);
    await expectNoA11yViolations(container);
  });
});
