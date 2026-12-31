/**
 * Streaming guard for rich Markdown blocks.
 *
 * While a reply streams, remark parses an unclosed display-math block and an
 * unclosed fenced code block as complete nodes that extend to the end of the
 * current input. Feeding those partial nodes to KaTeX or Mermaid makes the
 * rich renderer alternate between error and success on every chunk. This
 * remark plugin keeps unclosed display math as plain pending text and marks
 * unclosed fences so Markdown can keep them as plain code until the closing
 * delimiter arrives.
 */

export type StreamingMarkdownNode = {
  type: string;
  value?: string;
  meta?: unknown;
  data?: Record<string, unknown>;
  children?: StreamingMarkdownNode[];
  position?: {
    start?: { offset?: number };
    end?: { offset?: number };
  };
};

/** DOM attribute on pending display math paragraphs; value is "math". */
export const PENDING_MARKDOWN_ATTRIBUTE = "data-markdown-pending";
/** Internal hast property marking a code node whose fence is still open. */
export const PENDING_CODE_ATTRIBUTE = "data-streaming-pending";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

/** Removes blockquote markers and container indentation from one source line. */
function stripContainerPrefix(line: string): string {
  return line.replace(/\r$/, "").replace(/^(?:\s*>\s*)*\s*/, "");
}

function sliceFor(source: string, node: StreamingMarkdownNode): string | null {
  const start = node.position?.start?.offset;
  const end = node.position?.end?.offset;
  if (start === undefined || end === undefined || end < start) return null;
  return source.slice(start, end);
}

/** True when a fenced code slice reaches EOF without a matching closing fence. */
export function isUnclosedFenceSlice(slice: string): boolean {
  const lines = slice.split("\n");
  const opening = /^ {0,3}(`{3,}|~{3,})/.exec((lines[0] ?? "").replace(/\r$/, ""));
  if (!opening) return false;
  if (lines.length < 2) return true;
  const sequence = opening[1] ?? "";
  const marker = sequence[0] === "~" ? "~" : "`";
  const close = new RegExp("^" + marker + "{" + sequence.length + ",}[ \\t]*$");
  return !close.test(stripContainerPrefix(lines[lines.length - 1] ?? ""));
}

/** True when a display-math slice reaches EOF without a matching closing fence. */
export function isUnclosedMathSlice(slice: string): boolean {
  const lines = slice.split("\n");
  const opening = /^ {0,3}(\${2,})/.exec((lines[0] ?? "").replace(/\r$/, ""));
  if (!opening) return false;
  if (lines.length < 2) return true;
  const openCount = opening[1]?.length ?? 2;
  const close = new RegExp("^\\$" + "{" + openCount + ",}[ \\t]*$");
  return !close.test(stripContainerPrefix(lines[lines.length - 1] ?? ""));
}

function convertMathToPendingText(node: StreamingMarkdownNode) {
  const raw = typeof node.value === "string" ? node.value : "";
  const value = raw.replace(/\r?\n$/, "");
  node.type = "paragraph";
  delete node.value;
  delete node.meta;
  node.children = value ? [{ type: "text", value }] : [];
  node.data = {
    hProperties: {
      [PENDING_MARKDOWN_ATTRIBUTE]: "math",
    },
  };
}

function markFencePending(node: StreamingMarkdownNode) {
  const data = asRecord(node.data) ?? {};
  const properties = asRecord(data.hProperties) ?? {};
  node.data = {
    ...data,
    hProperties: {
      ...properties,
      [PENDING_CODE_ATTRIBUTE]: "code",
    },
  };
}

/**
 * Remark plugin that neutralises an unclosed trailing display-math block and
 * marks an unclosed trailing code fence as pending before rehype runs.
 */
export function streamingMarkdownPlugin() {
  return (tree: StreamingMarkdownNode, file?: { value?: unknown }): void => {
    const source = typeof file?.value === "string" ? file.value : "";
    if (!source) return;

    const visit = (node: StreamingMarkdownNode) => {
      if (node.type === "math") {
        const slice = sliceFor(source, node);
        if (slice !== null && isUnclosedMathSlice(slice)) {
          convertMathToPendingText(node);
          return;
        }
      } else if (node.type === "code") {
        const slice = sliceFor(source, node);
        if (slice !== null && isUnclosedFenceSlice(slice)) {
          markFencePending(node);
        }
      }
      if (node.children) {
        for (const child of node.children) visit(child);
      }
    };

    visit(tree);
  };
}
