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

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Input aria-label="名称" />);
    await expectNoA11yViolations(container);
  });
});
