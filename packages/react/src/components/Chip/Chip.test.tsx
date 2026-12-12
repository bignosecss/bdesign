import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Chip } from "./Chip";

describe("Chip", () => {
  it("exposes selection through aria-pressed", async () => {
    const { rerender } = render(<Chip selected={false}>进行中</Chip>);
    const chip = screen.getByRole("button", { name: "进行中" });
    expect(chip).toHaveAttribute("aria-pressed", "false");
    rerender(<Chip selected>进行中</Chip>);
    expect(screen.getByRole("button", { name: "进行中" })).toHaveAttribute("aria-pressed", "true");
  });

  it("renders a separate remove control when onRemove is given", async () => {
    const onRemove = vi.fn();
    render(
      <Chip selected onRemove={onRemove} removeLabel="移除设计评审">
        设计评审
      </Chip>,
    );
    await userEvent.click(screen.getByRole("button", { name: "移除设计评审" }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "设计评审" })).toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Chip selected>进行中</Chip>);
    await expectNoA11yViolations(container);
  });
});
