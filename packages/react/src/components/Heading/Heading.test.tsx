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
    expect(heading).toHaveClass("text-headline-sm", "text-balance");
  });

  it("balances wrapped lines by default and lets a caller override the wrap", () => {
    render(
      <>
        <Heading level={2}>平衡标题</Heading>
        <Heading level={2} className="text-nowrap">
          不换行标题
        </Heading>
      </>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "平衡标题" })).toHaveClass("text-balance");
    const nowrap = screen.getByRole("heading", { level: 2, name: "不换行标题" });
    expect(nowrap).toHaveClass("text-nowrap");
    expect(nowrap).not.toHaveClass("text-balance");
  });

  it("maps the display and xl sizes to their type tokens", () => {
    render(
      <>
        <Heading level={1} size="display">
          大标题
        </Heading>
        <Heading level={2} size="xl">
          区块
        </Heading>
      </>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "大标题" })).toHaveClass(
      "text-display-lg",
    );
    expect(screen.getByRole("heading", { level: 2, name: "区块" })).toHaveClass("text-headline-xl");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Heading level={2}>标题</Heading>);
    await expectNoA11yViolations(container);
  });
});
