import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { CodeBlock } from "./CodeBlock";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("CodeBlock", () => {
  it("shows the language label and copies the code without line numbers", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<CodeBlock language="tsx" code={"const a = 1;\nconst b = 2;\n"} lineNumbers />);

    expect(screen.getByText("tsx")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();

    const button = screen.getByRole("button", { name: "Copy code" });
    const label = button.querySelector("[data-copy-label]");
    expect(label).toHaveTextContent("Copy code");
    expect(button.closest("[data-code-block]")?.firstElementChild).toHaveClass("py-1.5");
    await userEvent.click(button);

    expect(writeText).toHaveBeenCalledWith("const a = 1;\nconst b = 2;");
    await waitFor(() => expect(button).toHaveAccessibleName("Copied: Copy code"));
    expect(button).toHaveAttribute("data-copy-state", "copied");
    expect(button).toHaveClass("text-accent-text");
    expect(label).toHaveTextContent("Copy code");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("announces a failed copy without disabling retry", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });

    render(
      <CodeBlock code="echo ok" labels={{ copy: "复制", copied: "已复制", failed: "复制失败" }} />,
    );

    const button = screen.getByRole("button", { name: "复制" });
    await userEvent.click(button);

    await waitFor(() => expect(button).toHaveAccessibleName("复制失败: 复制"));
    expect(button).toHaveAttribute("data-copy-state", "failed");
    expect(button).toHaveClass("text-error-base");
    expect(button.querySelector("[data-copy-label]")).toHaveTextContent("复制");
    expect(screen.getByRole("status")).toHaveTextContent("复制失败");
    expect(button).toBeEnabled();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <CodeBlock language="ts" code="const a = 1;" />
        <CodeBlock language="ts" code="const b = 2;" lineNumbers />
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
