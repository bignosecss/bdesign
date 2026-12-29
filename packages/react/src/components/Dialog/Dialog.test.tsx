import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "../Button/Button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogFooter,
} from "./Dialog";

function Demo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>打开</DialogTrigger>
      <DialogContent>
        <DialogTitle>确认删除？</DialogTitle>
        <DialogDescription>此操作不可撤销。</DialogDescription>
        <DialogFooter>
          <DialogClose render={<Button variant="text" />}>取消</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

describe("Dialog", () => {
  it("opens from the trigger and exposes title and description", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "打开" }));

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAccessibleName("确认删除？");
    expect(dialog).toHaveAccessibleDescription("此操作不可撤销。");
  });

  it("closes with Escape", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "打开" }));
    await screen.findByRole("dialog");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("closes from DialogClose", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "打开" }));
    await screen.findByRole("dialog");

    await userEvent.click(screen.getByRole("button", { name: "取消" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("has no serious accessibility violations when open", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "打开" }));
    const dialog = await screen.findByRole("dialog");
    await expectNoA11yViolations(dialog);
  });
});
