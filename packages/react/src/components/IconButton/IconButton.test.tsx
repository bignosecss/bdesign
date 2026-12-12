import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { IconButton } from "./IconButton";

const Icon = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16">
    <path d="M4 4l8 8" />
  </svg>
);

describe("IconButton", () => {
  it("exposes the label as the accessible name", () => {
    render(
      <IconButton label="关闭">
        <Icon />
      </IconButton>,
    );
    expect(screen.getByRole("button", { name: "关闭" })).toBeInTheDocument();
  });

  it("defaults to type=button and fires", async () => {
    const onClick = vi.fn();
    render(
      <IconButton label="关闭" onClick={onClick}>
        <Icon />
      </IconButton>,
    );
    const button = screen.getByRole("button", { name: "关闭" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <IconButton label="关闭">
        <Icon />
      </IconButton>,
    );
    await expectNoA11yViolations(container);
  });
});
