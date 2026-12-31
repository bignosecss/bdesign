import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Markdown } from "./Markdown";

const mermaid = vi.hoisted(() => ({
  initialize: vi.fn(),
  render: vi.fn(),
}));

const DIAGRAM_SVG = '<svg data-testid="mermaid-svg" viewBox="0 0 10 10"></svg>';

vi.mock("mermaid", () => ({ default: mermaid }));

vi.mock("../../lib/highlight", () => ({
  isPlainLanguage: (language: string) =>
    ["", "text", "txt", "plain", "plaintext"].includes(language.trim().toLowerCase()),
  highlightCode: vi.fn(async () => null),
}));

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
  mermaid.initialize.mockReset();
  mermaid.render.mockReset();
  mermaid.render.mockResolvedValue({ svg: DIAGRAM_SVG });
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

  it("marks a streaming answer busy and never renders a caret", () => {
    const { container, rerender } = render(<Markdown streaming>{"Streaming **answer**"}</Markdown>);

    expect(container.querySelector("[data-markdown]")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector("[data-chat-caret]")).toBeNull();
    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["Streaming", "answer"]);

    rerender(<Markdown>{"Streaming **answer**"}</Markdown>);
    expect(container.querySelector("[data-markdown]")).not.toHaveAttribute("aria-busy");
    expect(container.querySelector("[data-chat-caret]")).toBeNull();
  });

  it("blurs only newly arrived plain-text units while streaming", () => {
    const { container, rerender } = render(<Markdown streaming>{"Hello"}</Markdown>);

    expect(blurSpans(container).map((span) => span.textContent)).toEqual(["Hello"]);
    expect(blurSpans(container)[0]).toHaveClass("bds-chat-blur-in");
    expect(blurSpans(container)[0]?.style.getPropertyValue("--bds-chat-blur-delay")).toBe("0ms");
    expect(container.querySelector("[data-markdown]")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector("[data-chat-caret]")).toBeNull();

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
    expect(container.querySelector("[data-chat-caret]")).toBeNull();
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
    expect(container.querySelector("[data-chat-caret]")).toBeNull();

    rerender(<Markdown streaming>{"Hello **world** again"}</Markdown>);
    expect(blurSpans(container)).toHaveLength(0);
    expect(container.textContent).toBe("Hello world again");
  });

  it("renders KaTeX math by default and leaves dollar text alone when disabled", () => {
    const source = ["Inline $a^2 + b^2 = c^2$ and:", "", "$$", "E = mc^2", "$$"].join("\n");
    const { container, rerender } = render(<Markdown>{source}</Markdown>);

    expect(container.querySelector(".katex")).not.toBeNull();
    expect(container.querySelector(".katex-display")).not.toBeNull();

    rerender(<Markdown math={false}>{source}</Markdown>);
    expect(container.querySelector(".katex")).toBeNull();
    expect(container).toHaveTextContent("$a^2 + b^2 = c^2$");
  });

  it("keeps an unclosed display math block as pending text until it closes", () => {
    const lead = "The Gaussian integral has a closed form:\n\n";
    const formula = "\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}";
    const { container, rerender } = render(
      <Markdown streaming>{`${lead}$$\n\\int_{-\\infty}`}</Markdown>,
    );

    const pending = container.querySelector('[data-markdown-pending="math"]');
    expect(pending).not.toBeNull();
    expect(pending).toHaveTextContent("\\int_{-\\infty}");
    expect(container.querySelector(".katex-error")).toBeNull();
    expect(container.querySelector(".katex")).toBeNull();

    rerender(<Markdown streaming>{`${lead}$$\n${formula}`}</Markdown>);
    expect(container.querySelector("[data-markdown-pending='math']")).toHaveTextContent(formula);
    expect(container.querySelector(".katex-error")).toBeNull();

    rerender(<Markdown streaming>{`${lead}$$\n${formula}\n$$`}</Markdown>);
    expect(container.querySelector("[data-markdown-pending='math']")).toBeNull();
    expect(container.querySelector(".katex")).not.toBeNull();
    expect(container.querySelector(".katex-display")).not.toBeNull();
    expect(container.querySelector(".katex-error")).toBeNull();
  });

  it("keeps a completed formula while a following unclosed block stays pending", () => {
    const source = ["$$", "x^2", "$$", "", "$$", "\\frac{1}{"].join("\n");
    const { container } = render(<Markdown streaming>{source}</Markdown>);

    expect(container.querySelectorAll(".katex")).toHaveLength(1);
    expect(container.querySelector("[data-markdown-pending='math']")).toHaveTextContent(
      "\\frac{1}{",
    );
    expect(container.querySelector(".katex-error")).toBeNull();
  });

  it("keeps unclosed display math inside a blockquote pending", () => {
    const { container } = render(<Markdown streaming>{"> $$\n> \\frac{1}{"}</Markdown>);

    expect(container.querySelector("[data-markdown-pending='math']")).toHaveTextContent(
      "\\frac{1}{",
    );
    expect(container.querySelector(".katex-error")).toBeNull();
  });

  it("keeps an unclosed mermaid fence as plain code until it closes", async () => {
    const mermaid = await import("mermaid");
    const start = [
      "A scripted reply moves through four steps:",
      "",
      "```mermaid",
      "flowchart LR",
      '  A["Prompt"] --> B["Pick a scripted reply"]',
    ].join("\n");
    const { container, rerender } = render(<Markdown streaming>{start}</Markdown>);

    expect(container.querySelector("[data-markdown-diagram]")).toHaveAttribute(
      "data-markdown-pending",
      "code",
    );
    expect(container.querySelector("[data-code-block]")).toHaveTextContent("flowchart LR");
    expect(container.querySelector("[role='alert']")).toBeNull();
    expect(container.querySelector("figure[role='img']")).toBeNull();
    expect(mermaid.default.render).not.toHaveBeenCalled();
    expect(mermaid.default.initialize).not.toHaveBeenCalled();

    rerender(<Markdown streaming>{`${start}\n  B --> C["Stream markdown"]`}</Markdown>);
    expect(container.querySelector("[data-markdown-diagram]")).toHaveAttribute(
      "data-markdown-pending",
      "code",
    );
    expect(mermaid.default.render).not.toHaveBeenCalled();
    expect(container.querySelector("[role='alert']")).toBeNull();

    rerender(<Markdown streaming>{`${start}\n  B --> C["Stream markdown"]\n\`\`\``}</Markdown>);
    const figure = await screen.findByRole("img", { name: "Mermaid diagram" });
    expect(figure.querySelector('[data-testid="mermaid-svg"]')).not.toBeNull();
    expect(container.querySelector("[data-markdown-pending='code']")).toBeNull();
    expect(container.querySelector("[role='alert']")).toBeNull();
  });

  it("keeps an unclosed ordinary fence plain until the fence closes", () => {
    const unclosed = ["```ts", "const value ="].join("\n");
    const { container, rerender } = render(<Markdown>{unclosed}</Markdown>);

    const block = container.querySelector("[data-code-block]");
    expect(block).toHaveAttribute("data-markdown-pending", "code");
    expect(block).toHaveTextContent("const value =");

    rerender(<Markdown>{`${unclosed} 1;\n\`\`\``}</Markdown>);
    expect(container.querySelector("[data-markdown-pending='code']")).toBeNull();
    expect(container.querySelector("[data-code-block]")).toHaveTextContent("const value = 1;");
  });

  it("renders mermaid fences as diagrams and falls back when disabled or on error", async () => {
    const source = ["```mermaid", "flowchart LR", "  A --> B", "```"].join("\n");
    const { container, rerender } = render(<Markdown>{source}</Markdown>);

    expect(container.querySelector("[data-code-block]")).toHaveTextContent("flowchart LR");
    const figure = await screen.findByRole("img", { name: "Mermaid diagram" });
    expect(figure.querySelector('[data-testid="mermaid-svg"]')).not.toBeNull();
    expect(mermaid.initialize).toHaveBeenCalled();

    rerender(<Markdown mermaid={false}>{source}</Markdown>);
    expect(screen.queryByRole("img", { name: "Mermaid diagram" })).toBeNull();
    expect(container.querySelector("[data-code-block]")).toHaveTextContent("mermaid");

    mermaid.render.mockRejectedValueOnce(new Error("bad diagram"));
    rerender(<Markdown mermaid>{source}</Markdown>);
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not render diagram.");
    expect(container.querySelector("[data-code-block]")).toHaveTextContent("flowchart LR");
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
