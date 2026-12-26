import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
  it("renders an ordered list of source links with titles and domains", () => {
    render(<Sources heading="Sources" label="Cited sources" items={ITEMS} />);

    expect(screen.getByRole("heading", { level: 3, name: "Sources" })).toBeVisible();
    const list = screen.getByRole("list", { name: "Cited sources" });
    expect(list.tagName).toBe("OL");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    const first = screen.getByRole("link", { name: "E-bike battery life and health" });
    expect(first).toHaveAttribute("href", "https://wrenfield.com/battery-guide");
    const firstItem = first.closest("li");
    expect(firstItem).toHaveAttribute("data-source", "wrenfield");
    expect(firstItem).toHaveTextContent("wrenfield.com");
  });

  it("renders nothing when there are no cited sources", () => {
    const { container } = render(<Sources label="Cited sources" items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Sources heading="Sources" label="Cited sources" items={ITEMS} />);

    await expectNoA11yViolations(container);
  });
});
