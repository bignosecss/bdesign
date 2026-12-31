import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../test/axe";
import { CopyButton } from "./copy-button";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("CopyButton", () => {
  it("shares the 8px icon-to-label gap in compact and page-level tiers", () => {
    const { rerender } = render(
      <CopyButton
        text="code"
        labels={{ copy: "Copy", copied: "Copied", failed: "Copy failed", ariaLabel: "Copy code" }}
      />,
    );
    const compact = screen.getByRole("button", { name: "Copy code" });
    expect(compact).toHaveAttribute("data-copy-size", "compact");
    expect(compact).toHaveClass("gap-2");
    expect(compact).not.toHaveClass("gap-1.5");
    expect(compact.querySelector("[data-copy-label]")).toHaveTextContent("Copy");
    expect(compact.querySelector(".grid")).toBeNull();

    rerender(
      <CopyButton
        text="page"
        labels={{ copy: "Copy page", copied: "Copied", failed: "Copy failed" }}
        size="button"
      />,
    );
    const page = screen.getByRole("button", { name: "Copy page" });
    expect(page).toHaveAttribute("data-copy-size", "button");
    expect(page).toHaveClass("gap-2", "h-12");
  });

  it("keeps the compact label while glyph and ink report copied and failed states", async () => {
    const writeText = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    render(
      <CopyButton
        text="code"
        labels={{ copy: "Copy", copied: "Copied", failed: "Copy failed", ariaLabel: "Copy code" }}
      />,
    );
    const button = screen.getByRole("button", { name: "Copy code" });
    const label = button.querySelector("[data-copy-label]");
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-copy-state", "copied"));
    expect(label).toHaveTextContent("Copy");
    expect(button).toHaveAccessibleName("Copied: Copy code");
    expect(button).toHaveClass("text-accent-text");

    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-copy-state", "failed"));
    expect(label).toHaveTextContent("Copy");
    expect(button).toHaveAccessibleName("Copy failed: Copy code");
    expect(button).toHaveClass("text-error-base");
  });

  it("wraps icon-only controls in a tooltip that follows copied state", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    render(
      <CopyButton
        iconOnly
        text="code"
        labels={{
          copy: "Copy code",
          copied: "Copied",
          failed: "Copy failed",
          ariaLabel: "Copy code",
        }}
      />,
    );
    const button = screen.getByRole("button", { name: "Copy code" });
    expect(button.querySelector("[data-copy-label]")).toBeNull();
    await userEvent.hover(button);
    const tooltip = await screen.findByRole("tooltip", {}, { timeout: 1500 });
    expect(tooltip).toHaveTextContent("Copy code");
    expect(button).toHaveAttribute("aria-describedby", tooltip.id);
    expect(button).toHaveAccessibleName("Copy code");

    await userEvent.click(button);
    await waitFor(() => expect(tooltip).toHaveTextContent("Copied"));
    expect(button).toHaveAccessibleName("Copied: Copy code");
  });

  it("holds a page-level button opaque and width-stable with stacked complete content groups", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const { container } = render(
      <CopyButton
        text="page markdown"
        labels={{ copy: "Copy page", copied: "Copied", failed: "Copy failed" }}
        size="button"
        buttonVariant="tonal"
      />,
    );
    const button = screen.getByRole("button", { name: "Copy page" });
    const groups = button.querySelectorAll(".grid.justify-items-center > span");
    expect(groups).toHaveLength(4);
    expect(button.querySelectorAll(".grid.justify-items-center > .invisible")).toHaveLength(3);
    for (const group of groups) {
      expect(group).toHaveClass("inline-flex", "items-center", "gap-2");
      expect(group.querySelector("svg")).not.toBeNull();
    }
    const visible = button.querySelector(".grid.justify-items-center > span:not(.invisible)");
    expect(visible?.querySelector("span")?.textContent).toBe("Copy page");

    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-copy-state", "copied"));
    expect(writeText).toHaveBeenCalledWith("page markdown");
    expect(button).toHaveAccessibleName("Copied");
    expect(visible?.querySelector("span")?.textContent).toBe("Copied");
    expect(button).not.toHaveClass("text-accent-text");
    expect(button).not.toHaveClass("text-error-base");
    await expectNoA11yViolations(container);
  });

  it("applies failure ink, retry description and loader failure on page-level buttons", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn() },
    });
    render(
      <CopyButton
        text={async () => {
          throw new Error("missing markdown");
        }}
        labels={{ copy: "Copy page", copied: "Copied", failed: "Copy failed" }}
        size="button"
        buttonVariant="tonal"
        failedClassName="text-error-base"
        failedAriaDescription="Click again to retry"
      />,
    );
    const button = screen.getByRole("button", { name: "Copy page" });
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-copy-state", "failed"));
    expect(button).toHaveClass("text-error-base");
    expect(button).toHaveAttribute("aria-description", "Click again to retry");
    expect(button).toHaveAccessibleName("Copy failed");
    expect(button).toBeEnabled();
  });
});
