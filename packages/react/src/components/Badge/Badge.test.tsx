import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Badge } from "./Badge";

describe("Badge", () => {
  it("renders its tone classes", () => {
    render(<Badge tone="success">已完成</Badge>);
    expect(screen.getByText("已完成")).toHaveClass("bg-success-container");
  });

  it("is not a button", () => {
    render(<Badge>默认</Badge>);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Badge tone="warning">待确认</Badge>);
    await expectNoA11yViolations(container);
  });
});
