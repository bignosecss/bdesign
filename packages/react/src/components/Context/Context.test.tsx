import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Context } from "./Context";

const ITEMS = [
  { id: "system", label: "System prompt", tokens: 4200 },
  { id: "messages", label: "Messages", tokens: 25100 },
];

describe("Context", () => {
  it("shows usage in the trigger and opens the breakdown on click", async () => {
    render(<Context label="Context usage" used={42000} limit={128000} items={ITEMS} />);

    const trigger = screen.getByRole("button", { name: "Context usage: 33%" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("Context");
    expect(trigger).toHaveTextContent("33%");
    expect(screen.queryByRole("group", { name: "Context usage" })).not.toBeInTheDocument();

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const card = screen.getByRole("group", { name: "Context usage" });
    expect(card).toHaveTextContent("42,000 / 128,000 tokens");
    expect(screen.getByRole("progressbar", { name: /Context usage/i })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Token breakdown" })).toBeInTheDocument();
    expect(screen.getByText("Messages")).toBeInTheDocument();
    expect(screen.getByText("25,100")).toBeInTheDocument();
  });

  it("clamps invalid usage instead of rendering negative or broken values", () => {
    render(<Context label="Usage" used={-40} limit={0} />);
    const trigger = screen.getByRole("button", { name: "Usage: 0%" });
    expect(trigger).toHaveTextContent("0%");
  });

  it("supports the sm trigger size used in the composer toolbar", () => {
    render(<Context size="sm" label="Context usage" used={42000} limit={128000} />);
    expect(screen.getByRole("button", { name: "Context usage: 33%" })).toHaveClass("h-10");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Context label="Context usage" used={42000} limit={128000} items={ITEMS} defaultOpen />,
    );
    await expectNoA11yViolations(container);
  });
});
