import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "../Button/Button";
import { Dialog } from "./Dialog";

function Demo() {
  return (
    <Dialog>
      <Dialog.Trigger asChild>
        <Button>打开</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>确认删除？</Dialog.Title>
        <Dialog.Description>此操作不可撤销。</Dialog.Description>
        <Dialog.Footer>
          <Dialog.Close asChild>
            <Button variant="text">取消</Button>
          </Dialog.Close>
        </Dialog.Footer>
      </Dialog.Content>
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

  it("closes from Dialog.Close", async () => {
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
