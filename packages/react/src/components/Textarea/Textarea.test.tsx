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

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Textarea aria-label="备注" />);
    await expectNoA11yViolations(container);
  });
});
