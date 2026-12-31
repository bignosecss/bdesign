import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Sources } from "./Sources";

const ITEMS = [
  {
    id: "wrenfield",
    title: "E-bike battery life and health",
    domain: "wrenfield.com",
    href: "https://wrenfield.com/battery-guide",
  },
  {
    id: "review",
    title: "Cold-weather range test",
    domain: "ebike-review.com",
    href: "https://ebike-review.com/cold-weather-range",
  },
];

describe("Sources", () => {
  it("collapses to a flat Trace line and reveals keyboard-reachable links", async () => {
    const { container } = render(
      <Sources heading="Sources" summary="2 cited sources" label="Cited sources" items={ITEMS} />,
    );

    const trigger = screen.getByRole("button", { name: /Sources/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAccessibleName(/Done/);
    expect(screen.getByText("2 cited sources")).toBeVisible();
    expect(screen.queryByRole("list", { name: "Cited sources" })).not.toBeInTheDocument();
    expect(container.querySelector("[data-trace]")).toBeInTheDocument();
    expect(container.querySelector("[data-tool-status-mark]")).toBeNull();
    expect(trigger.querySelectorAll("svg")).toHaveLength(1);

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const list = screen.getByRole("list", { name: "Cited sources" });
    expect(list.tagName).toBe("OL");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    const first = screen.getByRole("link", { name: "E-bike battery life and health" });
    expect(first).toHaveAttribute("href", "https://wrenfield.com/battery-guide");
    const firstItem = first.closest("li");
    expect(firstItem).toHaveAttribute("data-source", "wrenfield");
    expect(firstItem).toHaveTextContent("1.");
    expect(firstItem).toHaveTextContent("wrenfield.com");
    expect(screen.queryByText(/opens in a new tab/i)).not.toBeInTheDocument();

    await userEvent.keyboard(" ");
    await waitFor(() =>
      expect(screen.queryByRole("list", { name: "Cited sources" })).not.toBeInTheDocument(),
    );
  });

  it("uses the used-sources fallback title when heading is omitted", () => {
    render(<Sources label="Cited sources" items={ITEMS.slice(0, 1)} />);

    expect(screen.getByRole("button", { name: /Used 1 source/i })).toBeVisible();
    expect(screen.queryByRole("list", { name: "Cited sources" })).not.toBeInTheDocument();
  });

  it("renders nothing when there are no cited sources", () => {
    const { container } = render(<Sources label="Cited sources" items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("supports defaultOpen and controlled expansion", () => {
    const { unmount } = render(<Sources label="Cited sources" defaultOpen items={ITEMS} />);
    expect(screen.getByRole("list", { name: "Cited sources" })).toBeInTheDocument();
    unmount();

    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Sources label="Cited sources" open={false} onOpenChange={onOpenChange} items={ITEMS} />,
    );
    expect(screen.queryByRole("list", { name: "Cited sources" })).not.toBeInTheDocument();
    rerender(<Sources label="Cited sources" open onOpenChange={onOpenChange} items={ITEMS} />);
    expect(screen.getByRole("list", { name: "Cited sources" })).toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Sources heading="Sources" label="Cited sources" defaultOpen items={ITEMS} />,
    );

    await expectNoA11yViolations(container);
  });
});
