import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Terminal } from "./Terminal";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Terminal", () => {
  it("shows the command, streamed output and status word, and copies the command", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(
      <Terminal
        label="Test run"
        command={"pnpm test src/sync\n"}
        output={"RUN  v3.2.4\n✓ retries a failed sync"}
        status="running"
        streaming
      />,
    );

    expect(screen.getByText("pnpm test src/sync", { exact: false })).toBeInTheDocument();
    expect(screen.getByText(/retries a failed sync/)).toBeInTheDocument();
    expect(screen.getByText("Running")).toBeInTheDocument();
    expect(document.querySelector("[data-chat-caret]")).not.toBeNull();
    expect(screen.getByRole("group", { name: "Test run" })).toHaveAttribute(
      "data-status",
      "running",
    );

    const button = screen.getByRole("button", { name: "Copy command" });
    const label = button.querySelector("[data-copy-label]");
    expect(label).toHaveTextContent("Copy command");
    await userEvent.click(button);
    expect(writeText).toHaveBeenCalledWith("pnpm test src/sync");
    await waitFor(() => expect(button).toHaveAccessibleName("Copied: Copy command"));
    expect(button).toHaveAttribute("data-copy-state", "copied");
    expect(button).toHaveClass("text-accent-text");
    expect(label).toHaveTextContent("Copy command");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("announces a failed copy without disabling retry and localizes labels", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });

    render(
      <Terminal
        label="构建命令"
        title="终端"
        command="pnpm build"
        status="error"
        labels={{
          copy: "复制命令",
          copied: "已复制",
          failed: "复制失败",
          status: { error: "失败" },
        }}
      />,
    );

    expect(screen.getByText("失败")).toBeInTheDocument();
    const button = screen.getByRole("button", { name: "复制命令" });
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAccessibleName("复制失败: 复制命令"));
    expect(button).toHaveAttribute("data-copy-state", "failed");
    expect(button).toHaveClass("text-error-base");
    expect(button.querySelector("[data-copy-label]")).toHaveTextContent("复制命令");
    expect(screen.getByRole("status")).toHaveTextContent("复制失败");
    expect(button).toBeEnabled();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <Terminal
          label="Test run"
          command="pnpm test src/sync"
          output={"RUN v3.2.4\n✓ retries a failed sync"}
          status="done"
        />
        <Terminal
          label="Build command"
          command="pnpm build"
          status="running"
          streaming
          output="building…"
        />
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
