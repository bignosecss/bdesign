import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "../Button/Button";
import { HoverCard } from "./HoverCard";

type DemoProps = {
  delay?: number;
  closeDelay?: number;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function Demo({ delay, closeDelay, defaultOpen, onOpenChange }: DemoProps) {
  return (
    <>
      <HoverCard
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange ? (open) => onOpenChange(open) : undefined}
      >
        <HoverCard.Trigger delay={delay} closeDelay={closeDelay}>
          查看定义
        </HoverCard.Trigger>
        <HoverCard.Content>
          <button type="button">操作</button>
          <a href="#details">详情</a>
        </HoverCard.Content>
      </HoverCard>
      <button type="button">后一项</button>
    </>
  );
}

function getPopup(): HTMLElement | null {
  return document.querySelector<HTMLElement>("[data-hover-card]");
}

describe("HoverCard", () => {
  it("renders a button trigger that exposes expanded state and controls the card", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "查看定义" });
    expect(trigger).toHaveAttribute("type", "button");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveAttribute("aria-controls");

    await userEvent.click(trigger);
    const popup = getPopup();
    expect(popup).not.toBeNull();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls", popup!.id);
    expect(popup!.id).toBeTruthy();
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(popup).not.toHaveAttribute("role");
    expect(screen.getByRole("button", { name: "操作" })).toBeInTheDocument();
  });

  it("keeps the card open on a second activation and moves focus to the first control", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "查看定义" });

    await userEvent.click(trigger);
    await userEvent.click(trigger);

    expect(getPopup()).not.toBeNull();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "操作" })).toHaveFocus();
  });

  it("supports controlled open state through open and onOpenChange", async () => {
    const onOpenChange = vi.fn();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            外部打开
          </button>
          <HoverCard
            open={open}
            onOpenChange={(next, details) => {
              onOpenChange(next);
              setOpen(next);
              void details;
            }}
          >
            <HoverCard.Trigger>查看定义</HoverCard.Trigger>
            <HoverCard.Content>
              <button type="button">操作</button>
            </HoverCard.Content>
          </HoverCard>
        </>
      );
    }

    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "外部打开" }));
    expect(getPopup()).not.toBeNull();
    expect(screen.getByRole("button", { name: "查看定义" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(getPopup()).toBeNull());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("button", { name: "查看定义" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("lets a controlled parent open and close from the trigger", async () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <HoverCard open={open} onOpenChange={(next) => setOpen(next)}>
          <HoverCard.Trigger>查看定义</HoverCard.Trigger>
          <HoverCard.Content>
            <button type="button">操作</button>
          </HoverCard.Content>
        </HoverCard>
      );
    }

    render(<Controlled />);
    const trigger = screen.getByRole("button", { name: "查看定义" });

    await userEvent.click(trigger);
    expect(getPopup()).not.toBeNull();
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(trigger);
    expect(screen.getByRole("button", { name: "操作" })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(getPopup()).toBeNull());
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("honours a canceled open and a canceled close from onOpenChange", async () => {
    const cancelOpen = vi.fn();
    const { unmount } = render(
      <HoverCard onOpenChange={(_next, details) => details.cancel()}>
        <HoverCard.Trigger>取消打开</HoverCard.Trigger>
        <HoverCard.Content>
          <p>说明</p>
        </HoverCard.Content>
      </HoverCard>,
    );
    const trigger = screen.getByRole("button", { name: "取消打开" });
    trigger.addEventListener("click", cancelOpen);
    await userEvent.click(trigger);
    expect(cancelOpen).toHaveBeenCalled();
    expect(getPopup()).toBeNull();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    unmount();

    render(
      <HoverCard defaultOpen onOpenChange={(_next, details) => details.cancel()}>
        <HoverCard.Trigger>取消关闭</HoverCard.Trigger>
        <HoverCard.Content>
          <p>说明</p>
        </HoverCard.Content>
      </HoverCard>,
    );
    expect(getPopup()).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(getPopup()).not.toBeNull();
    expect(screen.getByRole("button", { name: "取消关闭" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("keeps focus on the trigger when ArrowDown opens a card with no focusable controls", async () => {
    render(
      <HoverCard>
        <HoverCard.Trigger>查看定义</HoverCard.Trigger>
        <HoverCard.Content>
          <p>只有说明文字</p>
        </HoverCard.Content>
      </HoverCard>,
    );
    const trigger = screen.getByRole("button", { name: "查看定义" });
    trigger.focus();

    await userEvent.keyboard("{ArrowDown}");
    expect(getPopup()).not.toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("closes after a pen pointer leaves, like a mouse", async () => {
    render(<Demo delay={0} closeDelay={0} />);
    const trigger = screen.getByRole("button", { name: "查看定义" });

    await userEvent.click(trigger);
    expect(getPopup()).not.toBeNull();

    fireEvent.pointerLeave(trigger, { pointerType: "pen", relatedTarget: document.body });
    await waitFor(() => expect(getPopup()).toBeNull());
  });

  it("supports asChild triggers", async () => {
    render(
      <HoverCard>
        <HoverCard.Trigger asChild>
          <Button>更多</Button>
        </HoverCard.Trigger>
        <HoverCard.Content>
          <button type="button">操作</button>
        </HoverCard.Content>
      </HoverCard>,
    );

    const trigger = screen.getByRole("button", { name: "更多" });
    await userEvent.click(trigger);
    expect(getPopup()).not.toBeNull();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls", getPopup()!.id);
  });

  it("closes with Escape and returns focus to the trigger when focus is inside the card", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "查看定义" });

    await userEvent.click(trigger);
    await userEvent.click(trigger);
    const action = screen.getByRole("button", { name: "操作" });
    expect(action).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(getPopup()).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it("moves focus into the card with ArrowDown and ArrowUp", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "查看定义" });
    trigger.focus();

    await userEvent.keyboard("{ArrowDown}");
    expect(getPopup()).not.toBeNull();
    expect(screen.getByRole("button", { name: "操作" })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(getPopup()).toBeNull());
    expect(trigger).toHaveFocus();

    await userEvent.keyboard("{ArrowUp}");
    expect(getPopup()).not.toBeNull();
    expect(screen.getByRole("link", { name: "详情" })).toHaveFocus();
  });

  it("closes when Tab leaves the trigger or the card", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "查看定义" });

    await userEvent.click(trigger);
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "后一项" })).toHaveFocus();
    await waitFor(() => expect(getPopup()).toBeNull());

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "操作" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "详情" })).toHaveFocus();
    expect(getPopup()).not.toBeNull();
    await userEvent.tab();
    await waitFor(() => expect(getPopup()).toBeNull());
    expect(trigger).toHaveFocus();

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "操作" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await waitFor(() => expect(getPopup()).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it("closes on an outside click", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "查看定义" }));
    expect(getPopup()).not.toBeNull();

    await userEvent.click(document.body);
    await waitFor(() => expect(getPopup()).toBeNull());
  });

  it("opens on hover and closes when the pointer leaves", async () => {
    render(<Demo delay={0} closeDelay={0} />);
    const trigger = screen.getByRole("button", { name: "查看定义" });

    await userEvent.hover(trigger);
    await waitFor(() => expect(getPopup()).not.toBeNull());
    expect(screen.getByRole("button", { name: "操作" })).not.toHaveFocus();

    await userEvent.unhover(trigger);
    await waitFor(() => expect(getPopup()).toBeNull());
  });

  it("opens when the trigger receives keyboard focus", async () => {
    render(<Demo delay={30} />);
    const trigger = screen.getByRole("button", { name: "查看定义" });

    trigger.focus();
    await waitFor(() => expect(getPopup()).not.toBeNull(), { timeout: 500 });
    expect(trigger).toHaveFocus();
  });

  it("does not reopen from the focus delay after Escape returns focus", async () => {
    render(<Demo delay={30} closeDelay={0} />);
    const trigger = screen.getByRole("button", { name: "查看定义" });

    await userEvent.click(trigger);
    await userEvent.click(trigger);
    expect(screen.getByRole("button", { name: "操作" })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(getPopup()).toBeNull());
    expect(trigger).toHaveFocus();

    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(getPopup()).toBeNull();

    trigger.blur();
    trigger.focus();
    await waitFor(() => expect(getPopup()).not.toBeNull(), { timeout: 500 });
  });

  it("has no serious accessibility violations when open", async () => {
    render(
      <HoverCard defaultOpen>
        <HoverCard.Trigger>主题</HoverCard.Trigger>
        <HoverCard.Content>
          <div role="radiogroup" aria-label="主题">
            <label>
              <input type="radio" name="hover-card-theme" value="system" defaultChecked />
              跟随系统
            </label>
            <label>
              <input type="radio" name="hover-card-theme" value="light" />
              浅色
            </label>
          </div>
        </HoverCard.Content>
      </HoverCard>,
    );

    const popup = getPopup();
    expect(popup).not.toBeNull();
    await expectNoA11yViolations(popup!);
    await expectNoA11yViolations(document.body);
  });
});
