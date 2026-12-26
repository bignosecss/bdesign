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

  it("wraps body sizes with text-pretty and leaves inline labels unwrapped", () => {
    render(
      <>
        <Text as="p" size="body-lg">
          阅读正文
        </Text>
        <Text as="p">默认正文</Text>
        <Text as="p" size="body-sm">
          密集说明
        </Text>
        <Text size="label-md">标签</Text>
        <Text size="label-sm">小标签</Text>
        <Text size="caption">注记</Text>
      </>,
    );
    for (const name of ["阅读正文", "默认正文", "密集说明"]) {
      expect(screen.getByText(name)).toHaveClass("text-pretty");
    }
    for (const name of ["标签", "小标签", "注记"]) {
      expect(screen.getByText(name)).not.toHaveClass("text-pretty");
    }
  });

  it("lets a caller override the body wrap with a text-wrap utility", () => {
    render(<Text className="text-nowrap">单行</Text>);
    const node = screen.getByText("单行");
    expect(node).toHaveClass("text-nowrap");
    expect(node).not.toHaveClass("text-pretty");
  });

  it("keeps caller truncation from being reset by the default text-pretty", () => {
    render(
      <Text as="p" className="truncate">
        摘要
      </Text>,
    );
    const node = screen.getByText("摘要");
    expect(node).toHaveClass("truncate");
    expect(node).not.toHaveClass("text-pretty");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<Text as="p">正文</Text>);
    await expectNoA11yViolations(container);
  });
});
