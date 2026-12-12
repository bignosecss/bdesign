import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "../Button/Button";
import { Menu } from "./Menu";

describe("Menu", () => {
  it("opens and runs an item", async () => {
    const onSelect = vi.fn();
    render(
      <Menu>
        <Menu.Trigger asChild>
          <Button>更多</Button>
        </Menu.Trigger>
        <Menu.Content>
          <Menu.Item onClick={onSelect}>重命名</Menu.Item>
          <Menu.Item>删除</Menu.Item>
        </Menu.Content>
      </Menu>,
    );

    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    const item = await screen.findByRole("menuitem", { name: "重命名" });
    await userEvent.click(item);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("exposes menu semantics", async () => {
    render(
      <Menu>
        <Menu.Trigger asChild>
          <Button>更多</Button>
        </Menu.Trigger>
        <Menu.Content aria-label="项目操作">
          <Menu.Item>重命名</Menu.Item>
        </Menu.Content>
      </Menu>,
    );

    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    expect(await screen.findByRole("menu")).toBeInTheDocument();
  });

  it("has no serious accessibility violations when open", async () => {
    render(
      <Menu>
        <Menu.Trigger asChild>
          <Button>更多</Button>
        </Menu.Trigger>
        <Menu.Content aria-label="项目操作">
          <Menu.Item>重命名</Menu.Item>
        </Menu.Content>
      </Menu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    const menu = await screen.findByRole("menu");
    await expectNoA11yViolations(menu);
  });
});
