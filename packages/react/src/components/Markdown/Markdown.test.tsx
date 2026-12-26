import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Markdown } from "./Markdown";

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

function blurSpans(root: ParentNode) {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-stream-blur]"));
}

afterEach(() => {
  mockReducedMotion(false);
});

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

  it("keeps streaming blur and aria-busy without the caret when caret is false", () => {
    const { container } = render(
      <Markdown streaming caret={false}>
        {"Streaming **answer**"}
      </Markdown>,
    );

    expect(container.querySelector("[data-markdown]")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector("[data-chat-caret]")).toBeNull();
    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["Streaming", "answer"]);
  });

  it("blurs only newly arrived plain-text units while streaming", () => {
    const { container, rerender } = render(<Markdown streaming>{"Hello"}</Markdown>);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["Hello"]);
    expect(blurSpans(container)[0]).toHaveClass("bds-chat-blur-in");
    expect(blurSpans(container)[0]?.style.getPropertyValue("--bds-chat-blur-delay")).toBe("0ms");
    expect(container.querySelector("[data-markdown]")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector("[data-chat-caret]")).not.toBeNull();

    rerender(<Markdown streaming>{"Hello world"}</Markdown>);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["world"]);
    expect(container.textContent).toBe("Hello world");
    const worldSpan = blurSpans(container)[0];

    rerender(<Markdown streaming>{"Hello world bright now"}</Markdown>);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["bright", "now"]);
    expect(
      blurSpans(container).map((span) => span.style.getPropertyValue("--bds-chat-blur-delay")),
    ).toEqual(["0ms", "40ms"]);
    expect(worldSpan).not.toHaveAttribute("data-stream-blur");
    expect(worldSpan).not.toHaveClass("bds-chat-blur-in");
    expect(container.textContent).toBe("Hello world bright now");
  });

  it("blurs only the new text node when growth adds inline markdown", () => {
    const { container, rerender } = render(<Markdown streaming>{"Hello "}</Markdown>);
    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["Hello"]);

    rerender(<Markdown streaming>{"Hello **world**"}</Markdown>);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["world"]);
    expect(blurSpans(container.querySelector("strong")!).map((span) => span.textContent)).toEqual([
      "world",
    ]);
    expect(blurSpans(container.querySelector("p")!).map((span) => span.textContent)).toEqual([
      "world",
    ]);
    expect(container.textContent).toBe("Hello world");
  });

  it("splits CJK streaming text into grapheme units", () => {
    const { container, rerender } = render(<Markdown streaming>{"你好"}</Markdown>);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["你", "好"]);

    rerender(<Markdown streaming>{"你好世界"}</Markdown>);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["世", "界"]);
    expect(container.textContent).toBe("你好世界");
  });

  it("resets the prefix when streamed markdown is replaced", () => {
    const { container, rerender } = render(<Markdown streaming>{"First **answer**"}</Markdown>);
    const firstSpan = blurSpans(container)[0];

    rerender(<Markdown streaming>{"Second *reply*"}</Markdown>);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["Second", "reply"]);
    expect(blurSpans(container)[0]).not.toBe(firstSpan);
    expect(container.textContent).toBe("Second reply");
    expect(container.querySelector("[data-markdown]")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector("[data-chat-caret]")).not.toBeNull();
  });

  it("blurs headings, emphasis, lists, quotes, links and citations but skips code and tables", () => {
    const source = [
      "## Heading",
      "",
      "Paragraph **bold** and *italic* and `inline code`.",
      "",
      "- list item",
      "",
      "> blockquote text",
      "",
      "[link text](https://example.com) and battery[1](citation:battery).",
      "",
      "| Metric | Value |",
      "| --- | --- |",
      "| A | 1 |",
      "",
      "```ts",
      'const x = "table code";',
      "```",
    ].join("\n");

    const { container } = render(
      <Markdown citations={CITATIONS} streaming>
        {source}
      </Markdown>,
    );

    expect(blurSpans(container).length).toBeGreaterThan(0);
    expect(
      blurSpans(screen.getByRole("heading", { level: 2, name: "Heading" })).length,
    ).toBeGreaterThan(0);
    expect(blurSpans(container.querySelector("strong")!).length).toBeGreaterThan(0);
    expect(blurSpans(container.querySelector("em")!).length).toBeGreaterThan(0);
    expect(blurSpans(screen.getByRole("listitem")).length).toBeGreaterThan(0);
    expect(blurSpans(container.querySelector("blockquote")!).length).toBeGreaterThan(0);
    expect(blurSpans(screen.getByRole("link", { name: "link text" })).length).toBeGreaterThan(0);

    const citation = screen.getByRole("button", { name: "Source 1: wrenfield.com" });
    expect(citation).toHaveTextContent("1");
    expect(blurSpans(citation).length).toBeGreaterThan(0);

    const table = screen.getByRole("table");
    expect(table).toHaveTextContent("A");
    expect(blurSpans(table)).toHaveLength(0);

    const inlineCode = screen.getByText("inline code").closest("code");
    expect(inlineCode).not.toBeNull();
    expect(blurSpans(inlineCode!)).toHaveLength(0);

    const codeBlock = container.querySelector("[data-code-block]");
    expect(codeBlock).not.toBeNull();
    expect(codeBlock).toHaveTextContent('const x = "table code";');
    expect(blurSpans(codeBlock!)).toHaveLength(0);
  });

  it("does not blur or replay text outside streaming and resumes only on new text", () => {
    const { container, rerender } = render(<Markdown>{"Hello"}</Markdown>);
    expect(blurSpans(container)).toHaveLength(0);

    rerender(<Markdown streaming>{"Hello world"}</Markdown>);
    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["world"]);

    rerender(<Markdown streaming={false}>{"Hello world"}</Markdown>);
    expect(blurSpans(container)).toHaveLength(0);
    expect(container.querySelector(".bds-chat-blur-in")).toBeNull();
    expect(container.querySelector("[data-chat-caret]")).toBeNull();

    rerender(<Markdown streaming={false}>{"Hello world again"}</Markdown>);
    expect(blurSpans(container)).toHaveLength(0);

    rerender(<Markdown streaming>{"Hello world again more"}</Markdown>);
    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["more"]);
  });

  it("shows streaming markdown without blur under reduced motion", async () => {
    mockReducedMotion(true);
    const { container, rerender } = render(<Markdown streaming>{"Hello **world**"}</Markdown>);

    await waitFor(() => expect(blurSpans(container)).toHaveLength(0));
    expect(container.querySelector(".bds-chat-blur-in")).toBeNull();
    expect(container.textContent).toBe("Hello world");
    expect(container.querySelector("[data-markdown]")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector("[data-chat-caret]")).not.toBeNull();

    rerender(<Markdown streaming>{"Hello **world** again"}</Markdown>);
    expect(blurSpans(container)).toHaveLength(0);
    expect(container.textContent).toBe("Hello world again");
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
