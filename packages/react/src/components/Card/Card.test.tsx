import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./Card";

describe("Card", () => {
  it("composes header, title, description and content", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>项目</CardTitle>
          <CardDescription>最近更新</CardDescription>
        </CardHeader>
        <CardContent>内容</CardContent>
      </Card>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "项目" })).toBeInTheDocument();
    expect(screen.getByText("最近更新")).toBeInTheDocument();
    expect(screen.getByText("内容")).toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>项目</CardTitle>
        </CardHeader>
      </Card>,
    );
    await expectNoA11yViolations(container);
  });
});
