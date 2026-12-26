import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Input } from "./Input";

describe("Input", () => {
  it("forwards ref and props to the DOM input", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} aria-label="名称" placeholder="名称" />);
    expect(ref.current).toBe(screen.getByRole("textbox"));
  });

  it("marks invalid state from aria-invalid", () => {
    render(<Input aria-label="邮箱" aria-invalid="true" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
  });

  it("uses 16px body text on coarse pointers at every size", () => {
    render(
      <>
        <Input aria-label="小输入" size="sm" />
        <Input aria-label="默认输入" />
      </>,
    );
    const small = screen.getByRole("textbox", { name: "小输入" });
    const medium = screen.getByRole("textbox", { name: "默认输入" });
    expect(small).toHaveClass("text-body-sm", "pointer-coarse:text-body-lg");
    expect(medium).toHaveClass("text-body-md", "pointer-coarse:text-body-lg");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Input aria-label="名称" />);
    await expectNoA11yViolations(container);
  });
});
