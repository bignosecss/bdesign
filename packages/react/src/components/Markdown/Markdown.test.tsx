import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Markdown } from "./Markdown";

const CITATIONS = {
  battery: {
    label: "Source 1: wrenfield.com",
    domain: "wrenfield.com",
    title: "E-bike battery life and health: the 2026 buyer guide",
  },
};

describe("Markdown", () => {
  it("renders GFM blocks, fenced code through CodeBlock and inline citations", () => {
    const source = [
      "## **Strongest angle**",
      "",
      "Battery life[1](citation:battery) is **strong** and uses `code`.",
      "",
      "- Cold-weather range",
      "- Real charge length",
      "",
      "> The data comes from the top 25 videos.",
      "",
      "| Metric | Value |",
      "| --- | --- |",
      "| **Buyer questions** | 40% |",
      "",
      "Read the [buyer guide](https://wrenfield.com/guide).",
      "",
      "```ts",
      'const angle = "battery life";',
      "```",
    ].join("\n");

    const { container } = render(
      <Markdown citations={CITATIONS} flash>
        {source}
      </Markdown>,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Strongest angle" })).toBeInTheDocument();
    const strong = screen.getByText("strong");
    expect(strong.tagName).toBe("STRONG");
    expect(strong).toHaveClass("bd-emphasis");
    for (const node of container.querySelectorAll("strong")) {
      expect(node, node.textContent ?? "").toHaveClass("bd-emphasis");
      expect(node.className).not.toMatch(/\btext-(?:headline|body|label|caption|code)-/);
    }
    expect(screen.getByText("code").closest("code")).not.toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(container.querySelector("blockquote")).toHaveTextContent("The data comes from");
    expect(screen.getByRole("table")).toHaveTextContent("40%");
    expect(screen.getByRole("button", { name: "Source 1: wrenfield.com" })).toHaveTextContent("1");

    const external = screen.getByRole("link", { name: "buyer guide" });
    expect(external).toHaveAttribute("href", "https://wrenfield.com/guide");
    expect(external).toHaveAttribute("target", "_blank");
    expect(external).toHaveAttribute("rel", "noopener noreferrer");

    const codeBlock = container.querySelector("[data-code-block]");
    expect(codeBlock).not.toBeNull();
    expect(codeBlock).toHaveTextContent("ts");
    expect(codeBlock).toHaveTextContent('const angle = "battery life";');
  });

  it("ignores raw HTML, drops unsafe schemes and falls back for missing citations", () => {
    const source = [
      "<script>alert('x')</script>",
      "",
      "[bad](javascript:alert(1)) and [missing](citation:nope) and [safe](/docs/).",
      "",
      "<img src=x onerror=alert(1)>",
    ].join("\n");

    const { container } = render(<Markdown citations={CITATIONS}>{source}</Markdown>);

    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(screen.queryByText("alert('x')")).toBeNull();
    const bad = screen.getByText("bad");
    expect(bad.closest("a")).toBeNull();
    expect(screen.getByText("missing").closest("a")).toBeNull();
    expect(screen.getByRole("link", { name: "safe" })).toHaveAttribute("href", "/docs/");
    expect(screen.getByText("bad")).toBeInTheDocument();
  });

  it("resolves reference-style citation links through the citation map", () => {
    const { container } = render(
      <Markdown citations={CITATIONS}>
        {"The deploy[1][battery] rebuilt the cache.\n\n[battery]: citation:battery"}
      </Markdown>,
    );

    expect(container).toHaveTextContent("The deploy");
    expect(screen.getByRole("button", { name: "Source 1: wrenfield.com" })).toHaveTextContent("1");
    expect(container).not.toHaveTextContent("[battery]");
  });

  it("marks a streaming answer busy and shows the caret", () => {
    const { container, rerender } = render(<Markdown streaming>{"Streaming **answer**"}</Markdown>);

    expect(container.querySelector("[data-markdown]")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector("[data-chat-caret]")).not.toBeNull();

    rerender(<Markdown>{"Streaming **answer**"}</Markdown>);
    expect(container.querySelector("[data-markdown]")).not.toHaveAttribute("aria-busy");
    expect(container.querySelector("[data-chat-caret]")).toBeNull();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Markdown citations={CITATIONS}>
        {[
          "## Title",
          "",
          "Battery life[1](citation:battery) is **strong**.",
          "",
          "- One",
          "- Two",
          "",
          "| Metric | Value |",
          "| --- | --- |",
          "| A | 1 |",
          "",
          "```ts",
          "const a = 1;",
          "```",
        ].join("\n")}
      </Markdown>,
    );

    await expectNoA11yViolations(container);
  });
});
