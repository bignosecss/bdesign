import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  createRef,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
} from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../test/axe";
import {
  Button,
  Card,
  Dialog,
  HoverCard,
  IconButton,
  Menu,
  Select,
  Tabs,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  MenuTrigger,
  MenuContent,
  MenuItem,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectItemText,
  HoverCardTrigger,
  HoverCardContent,
  TabsList,
  TabsTrigger,
  TabsContent,
  type ButtonProps,
  type DialogCloseProps,
  type DialogTriggerProps,
  type HoverCardTriggerProps,
  type IconButtonProps,
  type MenuTriggerProps,
} from "../index";

type Expect<Value extends true> = Value;
type HasKey<Type, Key extends PropertyKey> = Key extends keyof Type ? true : false;
type RemovedCompositionKey = `as${"Child"}`;
type ButtonRenderer = (
  props: HTMLAttributes<HTMLElement>,
  state: { disabled: boolean },
) => ReactElement;

export type CompositionContractTypes = [
  Expect<HasKey<ButtonProps, RemovedCompositionKey> extends false ? true : false>,
  Expect<HasKey<IconButtonProps, RemovedCompositionKey> extends false ? true : false>,
  Expect<HasKey<DialogTriggerProps, RemovedCompositionKey> extends false ? true : false>,
  Expect<HasKey<DialogCloseProps, RemovedCompositionKey> extends false ? true : false>,
  Expect<HasKey<MenuTriggerProps, RemovedCompositionKey> extends false ? true : false>,
  Expect<HasKey<HoverCardTriggerProps, RemovedCompositionKey> extends false ? true : false>,
  Expect<HasKey<ButtonProps, "render"> extends true ? true : false>,
  Expect<HasKey<IconButtonProps, "render"> extends true ? true : false>,
  Expect<HasKey<DialogTriggerProps, "render"> extends true ? true : false>,
  Expect<HasKey<DialogCloseProps, "render"> extends true ? true : false>,
  Expect<HasKey<MenuTriggerProps, "render"> extends true ? true : false>,
  Expect<HasKey<HoverCardTriggerProps, "render"> extends true ? true : false>,
  Expect<ReactElement extends NonNullable<ButtonProps["render"]> ? true : false>,
  Expect<ReactElement extends NonNullable<IconButtonProps["render"]> ? true : false>,
  Expect<ButtonRenderer extends NonNullable<ButtonProps["render"]> ? true : false>,
  Expect<ButtonRenderer extends NonNullable<IconButtonProps["render"]> ? true : false>,
];

describe("composition contracts", () => {
  it("renders Button as an anchor with merged classes, styles, attributes and events", async () => {
    const events: string[] = [];
    const buttonClick = vi.fn(() => events.push("button"));
    const renderClick = vi.fn(() => events.push("render"));
    const buttonKeyDown = vi.fn();
    const renderKeyDown = vi.fn();

    render(
      <>
        <p id="settings-hint">在新标签页打开设置</p>
        <Button
          variant="outlined"
          size="md"
          id="settings-link"
          className="h-9 px-2"
          style={{ marginTop: 4 }}
          data-kind="action"
          aria-describedby="settings-hint"
          onClick={buttonClick}
          onKeyDown={buttonKeyDown}
          render={
            <a
              href="/settings"
              target="_blank"
              rel="noreferrer"
              className="render-custom"
              style={{ opacity: 0.8 }}
              data-route="/settings"
              aria-label="打开配置"
              onClick={renderClick}
              onKeyDown={renderKeyDown}
            />
          }
        >
          配置
        </Button>
      </>,
    );

    const link = screen.getByRole("link", { name: "打开配置" });
    expect(link).toHaveAttribute("href", "/settings");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
    expect(link).toHaveAttribute("id", "settings-link");
    expect(link).toHaveAttribute("data-kind", "action");
    expect(link).toHaveAttribute("data-route", "/settings");
    expect(link).toHaveAttribute("aria-describedby", "settings-hint");
    expect(link).not.toHaveAttribute("type");
    expect(link).toHaveClass("md-state", "rounded-full", "h-9", "px-2", "render-custom");
    expect(link).not.toHaveClass("h-12");
    expect(link).not.toHaveClass("px-6");
    expect(link.style.marginTop).toBe("4px");
    expect(link.style.opacity).toBe("0.8");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    await userEvent.click(link);
    expect(buttonClick).toHaveBeenCalledOnce();
    expect(renderClick).toHaveBeenCalledOnce();
    expect(events).toEqual(["render", "button"]);

    fireEvent.keyDown(link, { key: "Enter" });
    expect(buttonKeyDown).toHaveBeenCalledOnce();
    expect(renderKeyDown).toHaveBeenCalledOnce();
  });

  it("renders IconButton as a custom element and keeps its accessible name", async () => {
    const onClick = vi.fn();
    render(
      <IconButton
        label="返回首页"
        variant="tonal"
        size="md"
        id="home-link"
        className="size-9"
        onClick={onClick}
        render={<a href="/" className="render-icon" />}
      />,
    );

    const link = screen.getByRole("link", { name: "返回首页" });
    expect(link).toHaveAttribute("href", "/");
    expect(link).toHaveAttribute("aria-label", "返回首页");
    expect(link).toHaveAttribute("id", "home-link");
    expect(link).toHaveClass("md-state", "size-9", "render-icon");
    expect(link).not.toHaveClass("size-12");
    expect(link).not.toHaveAttribute("type");

    await userEvent.click(link);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("forwards Base UI state through function-form Button and IconButton renderers", async () => {
    const buttonClick = vi.fn();
    const { rerender } = render(
      <Button
        disabled
        onClick={buttonClick}
        render={(props, state) => (
          <button {...props} data-render-state={state.disabled ? "disabled" : "enabled"} />
        )}
      >
        保存
      </Button>,
    );

    const button = screen.getByRole("button", { name: "保存" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("data-render-state", "disabled");
    await userEvent.click(button);
    expect(buttonClick).not.toHaveBeenCalled();

    rerender(
      <Button
        onClick={buttonClick}
        render={(props, state) => (
          <button {...props} data-render-state={state.disabled ? "disabled" : "enabled"} />
        )}
      >
        保存
      </Button>,
    );
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("data-render-state", "enabled");
    await userEvent.click(button);
    expect(buttonClick).toHaveBeenCalledOnce();

    render(
      <IconButton
        label="删除"
        disabled
        render={(props, state) => (
          <button {...props} data-render-state={state.disabled ? "disabled" : "enabled"} />
        )}
      >
        <span aria-hidden="true">×</span>
      </IconButton>,
    );
    const icon = screen.getByRole("button", { name: "删除" });
    expect(icon).toBeDisabled();
    expect(icon).toHaveAttribute("type", "button");
    expect(icon).toHaveAttribute("data-render-state", "disabled");
  });

  it("preserves explicit type and default button type semantics across render targets", () => {
    const { rerender } = render(
      <Button type="submit" render={<button />}>
        提交
      </Button>,
    );
    expect(screen.getByRole("button", { name: "提交" })).toHaveAttribute("type", "submit");

    rerender(<Button render={<button />}>保存</Button>);
    expect(screen.getByRole("button", { name: "保存" })).toHaveAttribute("type", "button");

    rerender(<Button render={(props) => <button {...props} />}>保存</Button>);
    expect(screen.getByRole("button", { name: "保存" })).toHaveAttribute("type", "button");

    rerender(
      <Button type="submit" render={(props) => <button {...props} />}>
        提交
      </Button>,
    );
    expect(screen.getByRole("button", { name: "提交" })).toHaveAttribute("type", "submit");

    rerender(<Button render={<a href="/save" />}>保存</Button>);
    expect(screen.getByRole("link", { name: "保存" })).not.toHaveAttribute("type");

    rerender(<IconButton label="关闭" render={(props) => <button {...props} />} />);
    expect(screen.getByRole("button", { name: "关闭" })).toHaveAttribute("type", "button");

    rerender(<IconButton label="提交" type="submit" render={(props) => <button {...props} />} />);
    expect(screen.getByRole("button", { name: "提交" })).toHaveAttribute("type", "submit");

    rerender(<IconButton label="链接" render={<a href="/home" />} />);
    expect(screen.getByRole("link", { name: "链接" })).not.toHaveAttribute("type");
  });

  it("forwards callback refs across render target changes and cleans up on unmount", () => {
    const nodes: Array<HTMLElement | null> = [];
    const ref = (node: HTMLElement | null) => {
      nodes.push(node);
    };

    const { rerender, unmount } = render(<Button ref={ref}>保存</Button>);
    const button = screen.getByRole("button", { name: "保存" });
    expect(nodes.at(-1)).toBe(button);

    rerender(
      <Button ref={ref} render={<a href="/save" />}>
        保存
      </Button>,
    );
    const link = screen.getByRole("link", { name: "保存" });
    expect(nodes.at(-1)).toBe(link);
    const clearedIndex = nodes.indexOf(null);
    expect(clearedIndex).toBeGreaterThan(-1);
    expect(nodes.indexOf(link)).toBeGreaterThan(clearedIndex);

    rerender(
      <Button ref={ref} render={(props) => <button {...props} />}>
        保存
      </Button>,
    );
    const functionButton = screen.getByRole("button", { name: "保存" });
    expect(nodes.at(-1)).toBe(functionButton);

    unmount();
    expect(nodes.at(-1)).toBeNull();
  });

  it("forwards React 19 object refs through own and Base UI wrapper components", () => {
    const buttonRef = createRef<HTMLButtonElement>();
    const iconRef = createRef<HTMLButtonElement>();
    const cardRef = createRef<HTMLDivElement>();
    const tabsListRef = createRef<HTMLDivElement>();

    render(
      <>
        <Button ref={buttonRef}>保存</Button>
        <IconButton ref={iconRef} label="关闭">
          <span aria-hidden="true">×</span>
        </IconButton>
        <Card ref={cardRef}>卡片</Card>
        <Tabs defaultValue="one">
          <TabsList ref={tabsListRef} aria-label="选项">
            <TabsTrigger value="one">一</TabsTrigger>
          </TabsList>
          <TabsContent value="one">内容</TabsContent>
        </Tabs>
      </>,
    );

    expect(buttonRef.current).toBe(screen.getByRole("button", { name: "保存" }));
    expect(iconRef.current).toBe(screen.getByRole("button", { name: "关闭" }));
    expect(cardRef.current?.tagName).toBe("DIV");
    expect(tabsListRef.current).toBe(screen.getByRole("tablist", { name: "选项" }));
  });

  it("renders DialogTrigger as a Button with merged clicks, refs, and focus return", async () => {
    let triggerRef: HTMLElement | null = null;
    const captureTrigger = (node: HTMLElement | null) => {
      triggerRef = node;
    };
    const onClick = vi.fn();

    render(
      <Dialog>
        <DialogTrigger ref={captureTrigger} render={<Button variant="tonal" onClick={onClick} />}>
          打开确认
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>确认删除</DialogTitle>
          <DialogDescription>此操作不可撤销。</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    const trigger = screen.getByRole("button", { name: "打开确认" });
    expect(trigger).toHaveClass("md-state");
    expect(triggerRef).toBe(trigger);

    await userEvent.click(trigger);
    expect(onClick).toHaveBeenCalledOnce();
    await screen.findByRole("dialog", { name: "确认删除" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("renders MenuTrigger as a Button with keyboard open, close, ref, and selection", async () => {
    let triggerRef: HTMLElement | null = null;
    const captureTrigger = (node: HTMLElement | null) => {
      triggerRef = node;
    };
    const onSelect = vi.fn();

    render(
      <Menu>
        <MenuTrigger ref={captureTrigger} render={<Button variant="tonal" />}>
          项目操作
        </MenuTrigger>
        <MenuContent aria-label="项目操作">
          <MenuItem onClick={onSelect}>复制链接</MenuItem>
        </MenuContent>
      </Menu>,
    );

    const trigger = screen.getByRole("button", { name: "项目操作" });
    expect(triggerRef).toBe(trigger);

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(await screen.findByRole("menuitem", { name: "复制链接" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();

    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("menuitem", { name: "复制链接" }));
    expect(onSelect).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("renders HoverCardTrigger as a Button with ref, focus handoff, and Escape return", async () => {
    let triggerRef: HTMLElement | null = null;
    const captureTrigger = (node: HTMLElement | null) => {
      triggerRef = node;
    };

    render(
      <HoverCard>
        <HoverCardTrigger ref={captureTrigger} render={<Button variant="outlined" />}>
          查看说明
        </HoverCardTrigger>
        <HoverCardContent>
          <button type="button">操作</button>
        </HoverCardContent>
      </HoverCard>,
    );

    const trigger = screen.getByRole("button", { name: "查看说明" });
    expect(triggerRef).toBe(trigger);

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(await screen.findByRole("button", { name: "操作" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "操作" })).not.toBeInTheDocument(),
    );
    expect(trigger).toHaveFocus();
  });

  it("forwards open state to a function-form HoverCardTrigger renderer", async () => {
    render(
      <HoverCard>
        <HoverCardTrigger
          render={(props, state) => (
            <Button {...props} data-card-state={state.open ? "open" : "closed"} />
          )}
        >
          查看说明
        </HoverCardTrigger>
        <HoverCardContent>
          <button type="button">操作</button>
        </HoverCardContent>
      </HoverCard>,
    );

    const trigger = screen.getByRole("button", { name: "查看说明" });
    expect(trigger).toHaveAttribute("type", "button");
    expect(trigger).toHaveAttribute("data-card-state", "closed");

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(await screen.findByRole("button", { name: "操作" })).toBeInTheDocument();
    await waitFor(() => expect(trigger).toHaveAttribute("data-card-state", "open"));

    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "操作" })).not.toBeInTheDocument(),
    );
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("data-card-state", "closed");
  });

  it("accepts a button ref on HoverCardTrigger rendered as a Button", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <HoverCard>
        <HoverCardTrigger ref={ref} render={<Button variant="outlined" />}>
          查看定义
        </HoverCardTrigger>
        <HoverCardContent>
          <p>定义内容</p>
        </HoverCardContent>
      </HoverCard>,
    );

    expect(ref.current).toBe(screen.getByRole("button", { name: "查看定义" }));
    expect(ref.current?.tagName).toBe("BUTTON");
  });

  it("honors preventDefault from Button handlers on a HoverCard trigger", async () => {
    const onClick = vi.fn((event: ReactMouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
    });
    const onKeyDown = vi.fn((event: ReactKeyboardEvent<HTMLButtonElement>) => {
      event.preventDefault();
    });

    render(
      <HoverCard>
        <HoverCardTrigger render={<Button onClick={onClick} onKeyDown={onKeyDown} />}>
          取消打开
        </HoverCardTrigger>
        <HoverCardContent>
          <button type="button">操作</button>
        </HoverCardContent>
      </HoverCard>,
    );

    const trigger = screen.getByRole("button", { name: "取消打开" });
    await userEvent.click(trigger);
    expect(onClick).toHaveBeenCalledOnce();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "操作" })).not.toBeInTheDocument();

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "操作" })).not.toBeInTheDocument();
  });

  it("forwards open state to a function-form DialogTrigger renderer", async () => {
    render(
      <Dialog>
        <DialogTrigger
          render={(props, state) => (
            <Button {...props} data-dialog-state={state.open ? "open" : "closed"} />
          )}
        >
          打开设置
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>设置</DialogTitle>
          <DialogDescription>应用设置。</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    const trigger = screen.getByRole("button", { name: "打开设置" });
    expect(trigger).toHaveAttribute("data-dialog-state", "closed");

    await userEvent.click(trigger);
    await screen.findByRole("dialog", { name: "设置" });
    await waitFor(() => expect(trigger).toHaveAttribute("data-dialog-state", "open"));

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveAttribute("data-dialog-state", "closed"));
  });

  it("forwards disabled state to a function-form MenuTrigger renderer", async () => {
    const { rerender } = render(
      <Menu>
        <MenuTrigger
          disabled
          render={(props, state) => (
            <Button {...props} data-trigger-state={state.disabled ? "disabled" : "enabled"} />
          )}
        >
          项目操作
        </MenuTrigger>
        <MenuContent>
          <MenuItem>复制链接</MenuItem>
        </MenuContent>
      </Menu>,
    );

    const disabledTrigger = screen.getByRole("button", { name: "项目操作" });
    expect(disabledTrigger).toBeDisabled();
    expect(disabledTrigger).toHaveAttribute("data-trigger-state", "disabled");
    await userEvent.click(disabledTrigger);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    rerender(
      <Menu>
        <MenuTrigger
          render={(props, state) => (
            <Button {...props} data-trigger-state={state.disabled ? "disabled" : "enabled"} />
          )}
        >
          项目操作
        </MenuTrigger>
        <MenuContent>
          <MenuItem>复制链接</MenuItem>
        </MenuContent>
      </Menu>,
    );

    const trigger = screen.getByRole("button", { name: "项目操作" });
    expect(trigger).not.toBeDisabled();
    expect(trigger).toHaveAttribute("data-trigger-state", "enabled");
    await userEvent.click(trigger);
    expect(await screen.findByRole("menu")).toBeInTheDocument();
  });

  it("renders SelectTrigger through a Button render target and keeps selection", async () => {
    render(
      <Select defaultValue="todo">
        <SelectTrigger aria-label="状态" render={<Button variant="outlined" />} />
        <SelectContent>
          <SelectItem value="todo">
            <SelectItemText>待办</SelectItemText>
          </SelectItem>
          <SelectItem value="done">
            <SelectItemText>已完成</SelectItemText>
          </SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByRole("combobox", { name: "状态" });
    expect(trigger).toHaveClass("md-state");
    expect(trigger).toHaveTextContent("todo");

    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: "已完成" }));
    expect(trigger).toHaveTextContent("done");
  });

  it("has no serious accessibility violations when Button renders a link", async () => {
    const { container } = render(
      <>
        <p id="link-description">打开项目配置</p>
        <Button render={<a href="/settings" aria-describedby="link-description" />} variant="text">
          配置
        </Button>
      </>,
    );
    await expectNoA11yViolations(container);
  });

  it("has no serious accessibility violations for a Button-rendered Dialog trigger", async () => {
    render(
      <Dialog>
        <DialogTrigger render={<Button variant="tonal" />}>打开对话框</DialogTrigger>
        <DialogContent>
          <DialogTitle>关于 bdesign</DialogTitle>
          <DialogDescription>组件契约与 token 一起验证。</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await userEvent.click(screen.getByRole("button", { name: "打开对话框" }));
    await expectNoA11yViolations(await screen.findByRole("dialog"));
  });

  it("has no serious accessibility violations for a Button-rendered Menu trigger", async () => {
    render(
      <Menu>
        <MenuTrigger render={<Button variant="tonal" />}>项目操作</MenuTrigger>
        <MenuContent aria-label="项目操作">
          <MenuItem>复制链接</MenuItem>
        </MenuContent>
      </Menu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "项目操作" }));
    await expectNoA11yViolations(await screen.findByRole("menu"));
  });
});
