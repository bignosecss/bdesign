import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectItemIndicator,
} from "./Select";

function Demo() {
  return (
    <Select defaultValue="todo">
      <SelectTrigger aria-label="状态" />
      <SelectContent>
        <SelectItem value="todo">
          <SelectItemText>待办</SelectItemText>
          <SelectItemIndicator />
        </SelectItem>
        <SelectItem value="done">
          <SelectItemText>已完成</SelectItemText>
          <SelectItemIndicator />
        </SelectItem>
      </SelectContent>
    </Select>
  );
}

describe("Select", () => {
  it("opens and selects an option", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("combobox", { name: "状态" });
    expect(trigger).toHaveTextContent("todo");

    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: "已完成" }));

    expect(trigger).toHaveTextContent("done");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Demo />);
    await expectNoA11yViolations(container);
  });
});
