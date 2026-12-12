import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Tabs } from "./Tabs";

function Demo() {
  return (
    <Tabs defaultValue="daily">
      <Tabs.List aria-label="周期">
        <Tabs.Tab value="daily">日常</Tabs.Tab>
        <Tabs.Tab value="weekly">周报</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="daily">日常内容</Tabs.Panel>
      <Tabs.Panel value="weekly">周报内容</Tabs.Panel>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("shows the default panel and switches on click", async () => {
    render(<Demo />);
    expect(screen.getByText("日常内容")).toBeVisible();

    await userEvent.click(screen.getByRole("tab", { name: "周报" }));
    expect(await screen.findByText("周报内容")).toBeVisible();
    expect(screen.queryByText("日常内容")).not.toBeInTheDocument();
  });

  it("keeps one tab in the tab order", async () => {
    render(<Demo />);
    const tabs = screen.getAllByRole("tab");
    const tabIndexes = tabs.map((tab) => tab.getAttribute("tabindex"));
    expect(tabIndexes.filter((value) => value === "0")).toHaveLength(1);
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Demo />);
    await expectNoA11yViolations(container);
  });
});
