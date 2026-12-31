import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { IconButton } from "../IconButton/IconButton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./Tooltip";

const Icon = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16">
    <path d="M4 4l8 8" />
  </svg>
);

function Demo({
  delay = 0,
  closeDelay = 0,
  defaultOpen,
  open,
  onOpenChange,
}: {
  delay?: number;
  closeDelay?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean, details: { cancel: () => void }) => void;
}) {
  return (
    <>
      <Tooltip
        defaultOpen={defaultOpen}
        open={open}
        onOpenChange={onOpenChange ? (next, details) => onOpenChange(next, details) : undefined}
      >
        <TooltipTrigger
          delay={delay}
          closeDelay={closeDelay}
          render={<IconButton label="复制" variant="ghost" size="sm" />}
        >
          <Icon />
        </TooltipTrigger>
        <TooltipContent>复制</TooltipContent>
      </Tooltip>
      <button type="button">后一项</button>
    </>
  );
}

function getTooltip(): HTMLElement | null {
  return document.querySelector<HTMLElement>("[data-tooltip]");
}

describe("Tooltip", () => {
  it("opens on hover, links aria-describedby, and keeps the trigger name", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "复制" });
    expect(trigger).not.toHaveAttribute("aria-describedby");
    expect(getTooltip()).toBeNull();

    await userEvent.hover(trigger);
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("复制");
    expect(tooltip.id).toBeTruthy();
    expect(trigger).toHaveAttribute("aria-describedby", tooltip.id);
    expect(trigger).toHaveAccessibleName("复制");

    await userEvent.unhover(trigger);
    await waitFor(() => expect(getTooltip()).toBeNull());
    expect(trigger).not.toHaveAttribute("aria-describedby");
  });

  it("opens on keyboard focus without stealing focus and closes on Escape", async () => {
    render(<Demo delay={20} />);
    const trigger = screen.getByRole("button", { name: "复制" });

    trigger.focus();
    const tooltip = await screen.findByRole("tooltip", {}, { timeout: 1000 });
    expect(tooltip).toHaveTextContent("复制");
    expect(trigger).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(getTooltip()).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it("keeps the tooltip open while the pointer moves onto it", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "复制" });
    await userEvent.hover(trigger);
    const tooltip = await screen.findByRole("tooltip");

    fireEvent.pointerLeave(trigger, { relatedTarget: tooltip, pointerType: "mouse" });
    fireEvent.pointerEnter(tooltip, { pointerType: "mouse" });
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(getTooltip()).not.toBeNull();
  });

  it("supports controlled open state and canceled changes", async () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            外部打开
          </button>
          <Demo open={open} onOpenChange={setOpen} />
        </>
      );
    }

    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "外部打开" }));
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("复制");
    expect(screen.getByRole("button", { name: "复制" })).toHaveAttribute(
      "aria-describedby",
      tooltip.id,
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(getTooltip()).toBeNull());
  });

  it("respects a canceled open from onOpenChange", async () => {
    const onOpenChange = vi.fn((_next: boolean, details: { cancel: () => void }) => {
      details.cancel();
    });
    render(<Demo delay={0} onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole("button", { name: "复制" });
    await userEvent.hover(trigger);
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(getTooltip()).toBeNull();
    expect(onOpenChange).toHaveBeenCalled();
  });

  it("shares delay grouping inside TooltipProvider", async () => {
    render(
      <TooltipProvider delay={0} closeDelay={0}>
        <Tooltip>
          <TooltipTrigger render={<IconButton label="复制" variant="ghost" size="sm" />}>
            <Icon />
          </TooltipTrigger>
          <TooltipContent>复制</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<IconButton label="重新生成" variant="ghost" size="sm" />}>
            <Icon />
          </TooltipTrigger>
          <TooltipContent>重新生成</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    const copy = screen.getByRole("button", { name: "复制" });
    await userEvent.hover(copy);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("复制");
    await userEvent.unhover(copy);
    const retry = screen.getByRole("button", { name: "重新生成" });
    await userEvent.hover(retry);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("重新生成");
  });

  it("has no serious accessibility violations when open", async () => {
    render(<Demo defaultOpen />);
    const tooltip = getTooltip();
    expect(tooltip).not.toBeNull();
    await expectNoA11yViolations(document.body);
  });
});
