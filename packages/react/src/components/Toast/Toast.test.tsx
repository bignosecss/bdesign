import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "../Button/Button";
import { Toast } from "./Toast";

function Demo() {
  const toast = Toast.useToast();
  return (
    <Button onClick={() => toast.add({ title: "已保存", description: "项目设置已更新。" })}>
      显示通知
    </Button>
  );
}

describe("Toast", () => {
  it("adds a toast with a title and description", async () => {
    render(
      <Toast.Provider>
        <Demo />
      </Toast.Provider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "显示通知" }));
    expect(await screen.findByText("已保存")).toBeInTheDocument();
    expect(screen.getByText("项目设置已更新。")).toBeInTheDocument();
  });
});
