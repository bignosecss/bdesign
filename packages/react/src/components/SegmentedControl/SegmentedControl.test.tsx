import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { SegmentedControl, type SegmentedControlOption } from "./SegmentedControl";

const OPTIONS: SegmentedControlOption[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

function Harness({ onChange }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState("system");
  return (
    <SegmentedControl
      label="Appearance"
      options={OPTIONS}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

describe("SegmentedControl", () => {
  it("renders a labelled radio group and reports changes", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    expect(screen.getByRole("group", { name: "Appearance" })).toBeInTheDocument();
    const system = screen.getByRole("radio", { name: "System" });
    const dark = screen.getByRole("radio", { name: "Dark" });
    expect(system).toBeChecked();
    expect(dark).not.toBeChecked();

    await userEvent.click(screen.getByText("Dark"));
    expect(onChange).toHaveBeenCalledWith("dark");
    expect(dark).toBeChecked();
    expect(system).not.toBeChecked();
    expect(screen.getByText("Dark").closest("[data-part='option']")).toHaveAttribute(
      "data-selected",
      "true",
    );
    expect(screen.getByText("System").closest("[data-part='option']")).toHaveAttribute(
      "data-selected",
      "false",
    );
  });

  it("disables individual options and the whole group", async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <SegmentedControl
        label="Appearance"
        options={[OPTIONS[0]!, OPTIONS[1]!, { ...OPTIONS[2]!, disabled: true }]}
        value="system"
        onValueChange={onChange}
      />,
    );

    const dark = screen.getByRole("radio", { name: "Dark" });
    expect(dark).toBeDisabled();
    await userEvent.click(screen.getByText("Dark"));
    expect(onChange).not.toHaveBeenCalled();

    rerender(
      <SegmentedControl
        label="Appearance"
        options={OPTIONS}
        value="system"
        onValueChange={onChange}
        disabled
      />,
    );
    expect(screen.getByRole("radio", { name: "Light" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "System" })).toBeDisabled();
  });

  it("keeps the selected value controlled by its parent", () => {
    render(
      <SegmentedControl
        label="Appearance"
        options={OPTIONS}
        value="light"
        onValueChange={() => {}}
      />,
    );
    expect(screen.getByRole("radio", { name: "Light" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "System" })).not.toBeChecked();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Harness />);
    await expectNoA11yViolations(container);
  });
});
