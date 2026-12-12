import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Heading } from "./Heading";

describe("Heading", () => {
  it("maps level to the element", () => {
    render(
      <>
        <Heading level={1}>一</Heading>
        <Heading level={3}>三</Heading>
      </>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "一" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "三" })).toBeInTheDocument();
  });

  it("keeps level and visual size independent", () => {
    render(
      <Heading level={2} size="sm">
        小节
      </Heading>,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveClass("text-headline-sm");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Heading level={2}>标题</Heading>);
    await expectNoA11yViolations(container);
  });
});
