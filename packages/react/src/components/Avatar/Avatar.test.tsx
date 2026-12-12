import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Avatar } from "./Avatar";

describe("Avatar", () => {
  it("shows initials with an accessible name when there is no image", () => {
    render(<Avatar alt="安冉" fallback="安" />);
    expect(screen.getByRole("img", { name: "安冉" })).toHaveTextContent("安");
  });

  it("uses alt text on the image", () => {
    render(<Avatar alt="安冉" fallback="安" src="/me.png" />);
    expect(screen.getByAltText("安冉")).toHaveAttribute("src", "/me.png");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Avatar alt="安冉" fallback="安" />);
    await expectNoA11yViolations(container);
  });
});
