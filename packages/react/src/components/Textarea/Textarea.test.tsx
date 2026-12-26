import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Textarea } from "./Textarea";

describe("Textarea", () => {
  it("accepts text", async () => {
    render(<Textarea aria-label="备注" />);
    const textarea = screen.getByRole("textbox", { name: "备注" });
    await userEvent.type(textarea, "补充说明");
    expect(textarea).toHaveValue("补充说明");
  });

  it("uses 16px body text on coarse pointers at every size", () => {
    render(
      <>
        <Textarea aria-label="小备注" size="sm" />
        <Textarea aria-label="默认备注" />
      </>,
    );
    const small = screen.getByRole("textbox", { name: "小备注" });
    const medium = screen.getByRole("textbox", { name: "默认备注" });
    expect(small).toHaveClass("text-body-sm", "pointer-coarse:text-body-lg");
    expect(medium).toHaveClass("text-body-md", "pointer-coarse:text-body-lg");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Textarea aria-label="备注" />);
    await expectNoA11yViolations(container);
  });
});
