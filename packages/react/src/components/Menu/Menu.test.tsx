import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "../Button/Button";
import { Menu, MenuTrigger, MenuContent, MenuItem } from "./Menu";

describe("Menu", () => {
  it("opens and runs an item", async () => {
    const onSelect = vi.fn();
    render(
      <Menu>
        <MenuTrigger render={<Button />}>更多</MenuTrigger>
        <MenuContent>
          <MenuItem onClick={onSelect}>重命名</MenuItem>
          <MenuItem>删除</MenuItem>
        </MenuContent>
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
        <MenuTrigger render={<Button />}>更多</MenuTrigger>
        <MenuContent aria-label="项目操作">
          <MenuItem>重命名</MenuItem>
        </MenuContent>
      </Menu>,
    );

    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    expect(await screen.findByRole("menu")).toBeInTheDocument();
  });

  it("forwards positioner props to the menu content", async () => {
    render(
      <Menu>
        <MenuTrigger render={<Button />}>更多</MenuTrigger>
        <MenuContent
          side="bottom"
          align="end"
          sideOffset={8}
          alignOffset={-4}
          collisionPadding={8}
          aria-label="语言"
        >
          <MenuItem>简体中文</MenuItem>
        </MenuContent>
      </Menu>,
    );

    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    const menu = await screen.findByRole("menu");
    expect(menu).toHaveAttribute("data-side", "bottom");
    expect(menu).toHaveAttribute("data-align", "end");
  });

  it("renders link items as anchors", async () => {
    render(
      <Menu>
        <MenuTrigger render={<Button />}>语言</MenuTrigger>
        <MenuContent aria-label="选择语言">
          <MenuItem
            render={
              <a
                href="/zh/"
                hrefLang="zh-CN"
                lang="zh-CN"
                dir="ltr"
                rel="alternate"
                aria-current="page"
              />
            }
          >
            简体中文
          </MenuItem>
        </MenuContent>
      </Menu>,
    );

    await userEvent.click(screen.getByRole("button", { name: "语言" }));
    const item = await screen.findByRole("menuitem", { name: "简体中文" });
    expect(item.tagName).toBe("A");
    expect(item).toHaveAttribute("href", "/zh/");
    expect(item).toHaveAttribute("hreflang", "zh-CN");
    expect(item).toHaveAttribute("lang", "zh-CN");
    expect(item).toHaveAttribute("dir", "ltr");
    expect(item).toHaveAttribute("rel", "alternate");
    expect(item).toHaveAttribute("aria-current", "page");
  });

  it("has no serious accessibility violations when open", async () => {
    render(
      <Menu>
        <MenuTrigger render={<Button />}>更多</MenuTrigger>
        <MenuContent aria-label="项目操作">
          <MenuItem>重命名</MenuItem>
        </MenuContent>
      </Menu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    const menu = await screen.findByRole("menu");
    await expectNoA11yViolations(menu);
  });
});
