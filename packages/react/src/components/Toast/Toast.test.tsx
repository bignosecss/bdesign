import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "../Button/Button";
import { Toast } from "./Toast";

const STACK_TITLES = ["通知 1", "通知 2", "通知 3", "通知 4", "通知 5"];
const ALL_TITLES = [...STACK_TITLES, "已保存", "同步失败", "高优先级"];
// Base UI hides close buttons from the accessibility tree until the viewport is hovered or
// focused; jsdom does not hover, so query the label instead of the button role.
const CLOSE_BUTTON = 'button[aria-label="关闭通知"]';

function Demo() {
  const toast = Toast.useToast();
  const addStack = (count: number) => {
    for (let index = 1; index <= count; index += 1) {
      toast.add({
        title: `通知 ${index}`,
        description: "连续触发，最多同时显示 3 条。",
      });
    }
  };
  return (
    <div className="flex flex-wrap gap-3">
      <Button onClick={() => toast.add({ title: "已保存", description: "项目设置已更新。" })}>
        显示通知
      </Button>
      <Button
        onClick={() =>
          toast.add({
            title: "同步失败",
            description: "网络不可用，稍后会自动重试。",
            type: "error",
          })
        }
      >
        显示错误通知
      </Button>
      <Button
        onClick={() =>
          toast.add({
            title: "高优先级",
            description: "需要立即播报。",
            priority: "high",
          })
        }
      >
        显示高优先级通知
      </Button>
      <Button onClick={() => addStack(3)}>连续显示 3 条</Button>
      <Button onClick={() => addStack(5)}>连续显示 5 条</Button>
    </div>
  );
}

async function waitForTitlesInDocument(titles: string[]) {
  await waitFor(() => {
    for (const title of ALL_TITLES) {
      if (titles.includes(title)) {
        expect(screen.queryAllByText(title).length).toBeGreaterThan(0);
      } else {
        expect(screen.queryAllByText(title)).toHaveLength(0);
      }
    }
  });
}

async function closeToast(title: string, remaining: string[]) {
  const toast = screen.getByText(title).closest<HTMLElement>('[role="dialog"]');
  expect(toast).not.toBeNull();
  const button = toast?.querySelector<HTMLButtonElement>(CLOSE_BUTTON);
  expect(button).toBeTruthy();
  await userEvent.click(button as HTMLButtonElement);
  await waitFor(() => expect(screen.queryByText(title)).not.toBeInTheDocument());
  expect(document.querySelectorAll(CLOSE_BUTTON)).toHaveLength(remaining.length);
  for (const other of remaining) expect(screen.getByText(other)).toBeInTheDocument();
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

  it("closes the oldest toasts when more than limit are added", async () => {
    render(
      <Toast.Provider>
        <Demo />
      </Toast.Provider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "连续显示 5 条" }));
    await waitForTitlesInDocument(["通知 3", "通知 4", "通知 5"]);
    expect(document.querySelectorAll(CLOSE_BUTTON)).toHaveLength(3);
    expect(document.querySelectorAll("[data-limited]")).toHaveLength(0);

    const remaining = ["通知 3", "通知 4", "通知 5"];
    for (const title of ["通知 3", "通知 4", "通知 5"]) {
      remaining.splice(remaining.indexOf(title), 1);
      await closeToast(title, remaining);
    }
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("replaces an older error toast like any other toast", async () => {
    render(
      <Toast.Provider>
        <Demo />
      </Toast.Provider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "显示错误通知" }));
    expect(await screen.findByText("同步失败")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "连续显示 3 条" }));
    await waitForTitlesInDocument(["通知 1", "通知 2", "通知 3"]);
    expect(document.querySelectorAll(CLOSE_BUTTON)).toHaveLength(3);
    expect(document.querySelectorAll("[data-limited]")).toHaveLength(0);
  });

  it("replaces an older high-priority toast like any other toast", async () => {
    render(
      <Toast.Provider>
        <Demo />
      </Toast.Provider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "显示高优先级通知" }));
    await waitForTitlesInDocument(["高优先级"]);
    await userEvent.click(screen.getByRole("button", { name: "连续显示 3 条" }));
    await waitForTitlesInDocument(["通知 1", "通知 2", "通知 3"]);
    expect(document.querySelectorAll(CLOSE_BUTTON)).toHaveLength(3);
    expect(document.querySelectorAll("[data-limited]")).toHaveLength(0);
  });

  it("replaces the oldest toast when one more toast is added at the limit", async () => {
    render(
      <Toast.Provider>
        <Demo />
      </Toast.Provider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "连续显示 3 条" }));
    await waitForTitlesInDocument(["通知 1", "通知 2", "通知 3"]);
    await userEvent.click(screen.getByRole("button", { name: "显示通知" }));
    await waitForTitlesInDocument(["已保存", "通知 2", "通知 3"]);
    expect(document.querySelectorAll(CLOSE_BUTTON)).toHaveLength(3);
    expect(document.querySelectorAll("[data-limited]")).toHaveLength(0);
  });

  it("caps toasts at a custom limit", async () => {
    render(
      <Toast.Provider limit={2}>
        <Demo />
      </Toast.Provider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "连续显示 5 条" }));
    await waitForTitlesInDocument(["通知 4", "通知 5"]);
    expect(document.querySelectorAll(CLOSE_BUTTON)).toHaveLength(2);
    expect(document.querySelectorAll("[data-limited]")).toHaveLength(0);
  });

  it("has no serious accessibility violations with over-limit toasts replaced", async () => {
    render(
      <Toast.Provider>
        <Demo />
      </Toast.Provider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "连续显示 5 条" }));
    await waitForTitlesInDocument(["通知 3", "通知 4", "通知 5"]);
    await expectNoA11yViolations(document.body);
  });
});
