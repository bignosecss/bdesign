import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { CodeBlock } from "./CodeBlock";

const highlight = vi.hoisted(() => ({
  isPlainLanguage: (language: string) =>
    ["", "text", "txt", "plain", "plaintext"].includes(language.trim().toLowerCase()),
  highlightCode: vi.fn(),
}));

vi.mock("../../lib/highlight", () => highlight);

beforeEach(() => {
  highlight.highlightCode.mockImplementation(async (code: string, language: string) =>
    language === "ts" || language === "tsx"
      ? code
          .split("\n")
          .map((line) => (line ? [{ content: line, color: "var(--shiki-token-keyword)" }] : []))
      : null,
  );
});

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
    expect(button.querySelector("[data-copy-label]")).toBeNull();
    expect(button.closest("[data-code-block]")?.firstElementChild).toHaveClass(
      "py-2",
      "ps-4",
      "pe-2",
    );
    await userEvent.click(button);

    expect(writeText).toHaveBeenCalledWith("const a = 1;\nconst b = 2;");
    await waitFor(() => expect(button).toHaveAccessibleName("Copied: Copy code"));
    expect(button).toHaveAttribute("data-copy-state", "copied");
    expect(button).toHaveClass("text-accent-text");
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
    expect(button.querySelector("[data-copy-label]")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("复制失败");
    expect(button).toBeEnabled();
  });

  it("applies highlight tokens asynchronously, keeps empty lines and falls back for plain labels", async () => {
    const { container, rerender } = render(
      <CodeBlock language="ts" code={"const a = 1;\n\nconst b = 2;"} />,
    );

    await waitFor(() =>
      expect(container.querySelector("[data-code-highlighted='true']")).not.toBeNull(),
    );
    expect(container.querySelectorAll("[data-code-line]")).toHaveLength(3);
    const tokens = container.querySelectorAll("[data-code-token]");
    expect(tokens).toHaveLength(2);
    expect(tokens[0]).toHaveAttribute("style", expect.stringContaining("--shiki-token-keyword"));

    rerender(<CodeBlock language="text" code="plain text" />);
    await waitFor(() => expect(container.querySelector("[data-code-highlighted]")).toBeNull());
    expect(container.querySelector("[data-code-block]")).toHaveTextContent("plain text");

    rerender(<CodeBlock language="ts" code="const c = 3;" highlight={false} />);
    await waitFor(() => expect(container.querySelector("[data-code-highlighted]")).toBeNull());
    expect(container.querySelector("[data-code-block]")).toHaveTextContent("const c = 3;");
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
