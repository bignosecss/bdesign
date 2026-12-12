import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Text } from "./Text";

describe("Text", () => {
  it("renders a span by default with body-md", () => {
    render(<Text>正文</Text>);
    const node = screen.getByText("正文");
    expect(node.tagName).toBe("SPAN");
    expect(node).toHaveClass("text-body-md");
  });

  it("uses the requested element and tone", () => {
    render(
      <Text as="p" tone="secondary">
        说明
      </Text>,
    );
    const node = screen.getByText("说明");
    expect(node.tagName).toBe("P");
    expect(node).toHaveClass("text-content-secondary");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Text as="p">正文</Text>);
    await expectNoA11yViolations(container);
  });
});
