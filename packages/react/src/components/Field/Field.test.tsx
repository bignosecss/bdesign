import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Field } from "./Field";
import { Input } from "../Input/Input";

describe("Field", () => {
  it("associates the label with the control", () => {
    render(
      <Field label="项目名称">
        <Input />
      </Field>,
    );
    expect(screen.getByLabelText("项目名称")).toBe(screen.getByRole("textbox"));
  });

  it("links description and error through aria-describedby", () => {
    render(
      <Field label="邮箱" description="工作邮箱" error="格式不正确">
        <Input />
      </Field>,
    );
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(describedBy.split(" ").length).toBe(2);
    expect(screen.getByRole("alert")).toHaveTextContent("格式不正确");
  });

  it("uses the Field id so the label and the control agree", () => {
    render(
      <Field label="名称" id="project-name">
        <Input />
      </Field>,
    );
    expect(screen.getByRole("textbox")).toHaveAttribute("id", "project-name");
    expect(screen.getByLabelText("名称")).toBe(screen.getByRole("textbox"));
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Field label="名称" description="说明">
        <Input />
      </Field>,
    );
    await expectNoA11yViolations(container);
  });
});
