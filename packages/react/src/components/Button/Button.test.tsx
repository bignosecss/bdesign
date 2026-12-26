import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "./Button";

describe("Button", () => {
  it("defaults to type=button so it cannot submit a form by accident", () => {
    render(<Button>保存</Button>);
    expect(screen.getByRole("button", { name: "保存" })).toHaveAttribute("type", "button");
  });

  it("calls onClick", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>保存</Button>);
    await userEvent.click(screen.getByRole("button", { name: "保存" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("renders a custom element with render and keeps the classes", () => {
    render(
      <Button render={<a href="/settings" />} variant="text">
        配置
      </Button>,
    );
    const link = screen.getByRole("link", { name: "配置" });
    expect(link).toHaveClass("md-state");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("does not fire when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        保存
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "保存" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("maps every size to a label or dense role utility", () => {
    const expected = {
      xs: "text-caption",
      sm: "text-label-sm",
      md: "text-label-md",
      lg: "text-label-lg",
    } as const;
    for (const [size, role] of Object.entries(expected)) {
      const { unmount } = render(<Button size={size as keyof typeof expected}>保存</Button>);
      const button = screen.getByRole("button", { name: "保存" });
      expect(button, size).toHaveClass(role);
      expect(button, size).not.toHaveClass("text-body-lg");
      unmount();
    }
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Button variant="filled">保存</Button>);
    await expectNoA11yViolations(container);
  });
});
