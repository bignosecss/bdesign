import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Suggestion, type SuggestionItem } from "./Suggestion";

const ITEMS: SuggestionItem[] = [
  { id: "deploy", label: "Why is the deploy slow?", prompt: "Why is the checkout deploy slow?" },
  { id: "tests", label: "Run the sync tests" },
];

describe("Suggestion", () => {
  it("renders a labelled list of pill buttons and reports the picked item", async () => {
    const onSelect = vi.fn();
    const { container } = render(
      <Suggestion
        label="Suggested prompts"
        title="Try a prompt"
        items={ITEMS}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByText("Try a prompt")).toBeVisible();
    expect(screen.getByRole("list", { name: "Suggested prompts" })).toBeInTheDocument();
    const deploy = screen.getByRole("button", { name: "Why is the deploy slow?" });
    expect(deploy).toHaveClass("rounded-full");
    expect(container.querySelector(".rounded-md")).toBeNull();

    await userEvent.click(deploy);
    expect(onSelect).toHaveBeenCalledWith(ITEMS[0]);
  });

  it("disables suggestions and renders nothing for an empty list", () => {
    const { container, rerender } = render(
      <Suggestion label="Suggested prompts" items={ITEMS} onSelect={vi.fn()} disabled />,
    );
    expect(screen.getByRole("button", { name: "Run the sync tests" })).toBeDisabled();

    rerender(<Suggestion label="Suggested prompts" items={[]} onSelect={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Suggestion label="Suggested prompts" items={ITEMS} onSelect={vi.fn()} />,
    );
    await expectNoA11yViolations(container);
  });
});
