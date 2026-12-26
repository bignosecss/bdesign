"use client";

import {
  Children,
  isValidElement,
  useMemo,
  useRef,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "../../lib/cn";
import { usePrefersReducedMotion } from "../../lib/chat-shared";
import {
  BLUR_IN_DELAY_PROPERTY,
  BLUR_IN_FALLBACK_DURATION_MS,
  BLUR_IN_UNIT_ATTRIBUTE,
  BLUR_IN_UNIT_CLASS,
  blurInDelays,
  segmentStreamingUnits,
  useMotionMilliseconds,
  useStreamingBlurTracker,
  type StreamingBlurUnit,
} from "../../lib/streaming-blur";
import { CodeBlock, type CodeBlockLabels } from "../CodeBlock/CodeBlock";
import { InlineCitation } from "../InlineCitation/InlineCitation";

export type MarkdownCitation = {
  /** Accessible name of the citation pill, e.g. "Source 1: wrenfield.com". Required. */
  label: string;
  /** Source domain shown on the first line of the source card. Required. */
  domain: string;
  /** Source title shown on the second line of the source card. Required. */
  title: string;
};

export type MarkdownProps = {
  /** Markdown (GFM) source. Raw HTML is ignored. */
  children: string;
  /**
   * Citation sources keyed by id. Markdown links to `citation:<id>` (inline or
   * reference-style) render as InlineCitation pills; missing ids render the link
   * text without a link.
   */
  citations?: Record<string, MarkdownCitation>;
  /** Streaming answer: mark the answer busy and blur in newly arrived plain text. */
  streaming?: boolean;
  /**
   * Whether streaming shows the trailing caret. Defaults to true; blur-in and
   * aria-busy are unaffected when false.
   */
  caret?: boolean;
  /**
   * Flash committed markdown tokens (bold, links, inline code) once with
   * markdown-flash; under reduced motion they keep an accent container fill.
   */
  flash?: boolean;
  /** Labels forwarded to copy buttons in fenced code blocks. */
  codeLabels?: CodeBlockLabels;
  /** Extra classes merged onto the rendered root. */
  className?: string;
};

const BLOCK_FADE =
  "transition-opacity duration-[var(--motion-stream-in-duration)] ease-[var(--motion-stream-in-timing-function)] starting:opacity-0 motion-reduce:transition-none motion-reduce:starting:opacity-100 motion-reduce:opacity-100";

const TOKEN_FLASH =
  "rounded-sm motion-safe:animate-chat-markdown-flash motion-reduce:bg-accent-container";

const LINK_CLASSES =
  "rounded-sm text-accent-text underline decoration-border-strong underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const INLINE_CODE_CLASSES =
  "rounded-sm bg-surface-raised px-1 py-0.5 font-mono text-code text-content-primary";

const INLINE_TOKEN_CLASSES =
  "rounded-sm font-semibold text-content-primary motion-safe:animate-chat-markdown-flash motion-reduce:bg-accent-container";

const SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;
const ALLOWED_SCHEME_RE = /^(?:https?:|mailto:|tel:)/i;

/** Keep safe web and relative URLs, citation links, and drop other schemes. */
function safeMarkdownUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("citation:")) return trimmed;
  if (SCHEME_RE.test(trimmed)) {
    return ALLOWED_SCHEME_RE.test(trimmed) ? trimmed : "";
  }
  return trimmed;
}

function citationId(href: string): string {
  const raw = href.slice("citation:".length);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function textFromChildren(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textFromChildren).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textFromChildren(node.props.children);
  return "";
}

function cleanProps<T extends Record<string, unknown>>(props: T): Omit<T, "node"> {
  const rest = { ...props } as Record<string, unknown>;
  delete rest.node;
  return rest as Omit<T, "node">;
}

function firstElement(
  children: ReactNode,
): ReactElement<{ className?: string; children?: ReactNode }> | null {
  for (const child of Children.toArray(children)) {
    if (isValidElement<{ className?: string; children?: ReactNode }>(child)) return child;
  }
  return null;
}

type MarkdownOptions = {
  citations?: Record<string, MarkdownCitation>;
  flash: boolean;
  codeLabels?: CodeBlockLabels;
};

/* Streaming blur-in -------------------------------------------------------- */

type MarkdownNode = {
  type: string;
  value?: string;
  children?: MarkdownNode[];
  position?: {
    start?: { offset?: number };
    end?: { offset?: number };
  };
  data?: Record<string, unknown>;
};

type BlurrableText = {
  node: MarkdownNode;
  units: StreamingBlurUnit[];
  firstNewIndex: number;
};

/** Code, tables, raw HTML, math and SVG keep block-level stream-in only. */
const SKIP_BLUR_TYPES = new Set([
  "code",
  "inlineCode",
  "table",
  "html",
  "math",
  "inlineMath",
  "svg",
  "yaml",
  "toml",
  "definition",
]);

function collectBlurrableText(parent: MarkdownNode, out: MarkdownNode[]) {
  if (!parent.children) return;
  for (const child of parent.children) {
    if (SKIP_BLUR_TYPES.has(child.type)) continue;
    if (child.type === "text" && typeof child.value === "string") {
      out.push(child);
    } else if (child.children) {
      collectBlurrableText(child, out);
    }
  }
}

function stableCharsInNode(node: MarkdownNode, prefixLength: number): number {
  const value = node.value ?? "";
  const start = node.position?.start?.offset;
  const end = node.position?.end?.offset;
  if (start === undefined || end === undefined) {
    return Math.min(value.length, prefixLength);
  }
  if (end <= prefixLength) return value.length;
  if (start >= prefixLength) return 0;
  return Math.max(0, Math.min(value.length, prefixLength - start));
}

function applyStreamingBlur(tree: MarkdownNode, prefixLength: number, duration: number) {
  const targets: MarkdownNode[] = [];
  collectBlurrableText(tree, targets);
  if (targets.length === 0) return;

  const entries: BlurrableText[] = [];
  let newUnitCount = 0;
  for (const node of targets) {
    const value = node.value ?? "";
    const stable = stableCharsInNode(node, prefixLength);
    const units = segmentStreamingUnits(value);
    if (units.length === 0) continue;
    const firstNewIndex = units.findIndex((unit) => unit.start >= stable);
    if (firstNewIndex !== -1) {
      newUnitCount += units.length - firstNewIndex;
    }
    entries.push({ node, units, firstNewIndex });
  }
  if (entries.length === 0) return;

  const delays = blurInDelays(newUnitCount, duration);
  const byNode = new Map(entries.map((entry) => [entry.node, entry]));
  let cursor = 0;

  const rewrite = (parent: MarkdownNode) => {
    if (!parent.children) return;
    const nextChildren: MarkdownNode[] = [];
    for (const child of parent.children) {
      if (SKIP_BLUR_TYPES.has(child.type)) {
        nextChildren.push(child);
        continue;
      }
      const entry = byNode.get(child);
      if (entry) {
        // Render every unit of this text node as a span so earlier units keep
        // the same sibling position, and newly arrived units get fresh nodes
        // (and fresh CSS animations) after the plain spans already committed.
        for (let index = 0; index < entry.units.length; index += 1) {
          const unit = entry.units[index];
          if (!unit) continue;
          const isNew = entry.firstNewIndex !== -1 && index >= entry.firstNewIndex;
          let delay = 0;
          if (isNew) {
            delay = delays[cursor] ?? 0;
            cursor += 1;
          }
          // Keep trailing whitespace as a sibling text node so accessible
          // names of links and buttons still read "link text", not "linktext".
          const trailing = /(\s+)$/u.exec(unit.text);
          const trailingSpace = trailing?.[1] ?? "";
          const word = trailingSpace
            ? unit.text.slice(0, unit.text.length - trailingSpace.length)
            : unit.text;
          if (word) {
            nextChildren.push({
              type: "streamingBlurUnit",
              data: {
                hName: "span",
                ...(isNew
                  ? {
                      hProperties: {
                        className: [BLUR_IN_UNIT_CLASS],
                        [BLUR_IN_UNIT_ATTRIBUTE]: "",
                        style: `${BLUR_IN_DELAY_PROPERTY}: ${delay}ms`,
                      },
                    }
                  : {}),
              },
              children: [{ type: "text", value: word }],
            });
          }
          if (trailingSpace) {
            nextChildren.push({ type: "text", value: trailingSpace });
          }
        }
      } else if (child.children) {
        rewrite(child);
        nextChildren.push(child);
      } else {
        nextChildren.push(child);
      }
    }
    parent.children = nextChildren;
  };

  rewrite(tree);
}

function streamingBlurPlugin(prefixLength: number, duration: number) {
  return () => (tree: MarkdownNode) => {
    applyStreamingBlur(tree, prefixLength, duration);
  };
}

type MarkdownRemarkPlugins = NonNullable<ComponentProps<typeof ReactMarkdown>["remarkPlugins"]>;

const BASE_REMARK_PLUGINS: MarkdownRemarkPlugins = [remarkGfm];

function buildComponents(optionsRef: { current: MarkdownOptions }): Components {
  const tokenFlashClass = () => (optionsRef.current.flash ? TOKEN_FLASH : "");

  return {
    h1: ({ children: content, ...props }) => (
      <h1
        {...cleanProps(props)}
        className={cn(BLOCK_FADE, "text-headline-md text-content-primary")}
      >
        {content}
      </h1>
    ),
    h2: ({ children: content, ...props }) => (
      <h2
        {...cleanProps(props)}
        className={cn(BLOCK_FADE, "text-headline-sm text-content-primary")}
      >
        {content}
      </h2>
    ),
    h3: ({ children: content, ...props }) => (
      <h3
        {...cleanProps(props)}
        className={cn(BLOCK_FADE, "text-label-md font-bold text-content-primary")}
      >
        {content}
      </h3>
    ),
    h4: ({ children: content, ...props }) => (
      <h4
        {...cleanProps(props)}
        className={cn(BLOCK_FADE, "text-label-sm font-bold text-content-primary")}
      >
        {content}
      </h4>
    ),
    h5: ({ children: content, ...props }) => (
      <h5
        {...cleanProps(props)}
        className={cn(BLOCK_FADE, "text-label-sm font-bold text-content-primary")}
      >
        {content}
      </h5>
    ),
    h6: ({ children: content, ...props }) => (
      <h6
        {...cleanProps(props)}
        className={cn(BLOCK_FADE, "text-label-sm font-bold text-content-secondary")}
      >
        {content}
      </h6>
    ),
    p: ({ children: content, ...props }) => (
      <p {...cleanProps(props)} className={cn(BLOCK_FADE, "text-body-md text-content-primary")}>
        {content}
      </p>
    ),
    ul: ({ className: listClassName, children: content, ...props }) => (
      <ul
        {...cleanProps(props)}
        className={cn(
          BLOCK_FADE,
          listClassName?.includes("contains-task-list")
            ? "flex list-none flex-col gap-1"
            : "list-disc space-y-1 pl-5 marker:text-content-secondary",
          listClassName,
        )}
      >
        {content}
      </ul>
    ),
    ol: ({ children: content, ...props }) => (
      <ol
        {...cleanProps(props)}
        className={cn(BLOCK_FADE, "list-decimal space-y-1 pl-5 marker:text-content-secondary")}
      >
        {content}
      </ol>
    ),
    li: ({ children: content, ...props }) => (
      <li {...cleanProps(props)} className="pl-0.5 text-body-md text-content-primary">
        {content}
      </li>
    ),
    blockquote: ({ children: content, ...props }) => (
      <blockquote
        {...cleanProps(props)}
        className={cn(BLOCK_FADE, "border-l-2 border-border-strong pl-3 text-content-secondary")}
      >
        {content}
      </blockquote>
    ),
    hr: ({ ...props }) => (
      <hr {...cleanProps(props)} className={cn(BLOCK_FADE, "border-border-default")} />
    ),
    table: ({ children: content, ...props }) => (
      <div className={cn(BLOCK_FADE, "w-full overflow-x-auto")}>
        <table {...cleanProps(props)} className="w-full border-collapse text-left text-body-sm">
          {content}
        </table>
      </div>
    ),
    th: ({ children: content, ...props }) => (
      <th
        {...cleanProps(props)}
        className="border-b border-border-default pr-3 pb-2 text-left text-label-sm text-content-secondary"
      >
        {content}
      </th>
    ),
    td: ({ children: content, ...props }) => (
      <td
        {...cleanProps(props)}
        className="border-b border-border-default py-2 pr-3 align-top text-body-sm text-content-primary"
      >
        {content}
      </td>
    ),
    a: ({ href, children: content, className: linkClassName, ...props }) => {
      if (href?.startsWith("citation:")) {
        const citation = optionsRef.current.citations?.[citationId(href)];
        if (citation) {
          return (
            <InlineCitation label={citation.label} domain={citation.domain} title={citation.title}>
              {content}
            </InlineCitation>
          );
        }
        return <span className={linkClassName}>{content}</span>;
      }
      const safeHref = href ?? "";
      if (!safeHref) return <span className={linkClassName}>{content}</span>;
      const external = /^https?:\/\//i.test(safeHref);
      return (
        <a
          {...cleanProps(props)}
          href={safeHref}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={cn(LINK_CLASSES, tokenFlashClass(), linkClassName)}
        >
          {content}
        </a>
      );
    },
    strong: ({ children: content, ...props }) => (
      <strong
        {...cleanProps(props)}
        className={cn(
          "font-semibold text-content-primary",
          optionsRef.current.flash && INLINE_TOKEN_CLASSES,
        )}
      >
        {content}
      </strong>
    ),
    em: ({ children: content, ...props }) => (
      <em {...cleanProps(props)} className="italic">
        {content}
      </em>
    ),
    del: ({ children: content, ...props }) => (
      <del {...cleanProps(props)} className="line-through">
        {content}
      </del>
    ),
    code: ({ className: codeClassName, children: content, ...props }) => (
      <code {...cleanProps(props)} className={cn(INLINE_CODE_CLASSES, codeClassName)}>
        {optionsRef.current.flash ? (
          <span className={cn(TOKEN_FLASH, "bg-transparent")}>{content}</span>
        ) : (
          content
        )}
      </code>
    ),
    pre: ({ children: content }) => {
      const codeElement = firstElement(content);
      if (!codeElement) {
        return (
          <pre
            className={cn(
              BLOCK_FADE,
              "overflow-x-auto rounded-lg bg-surface-raised p-4 font-mono text-code text-content-primary",
            )}
          >
            {content}
          </pre>
        );
      }
      const codeClassName = codeElement.props.className ?? "";
      const languageMatch = /(?:^|\s)language-([\w-]+)/.exec(codeClassName);
      const code = textFromChildren(codeElement.props.children);
      return (
        <CodeBlock
          code={code}
          language={languageMatch?.[1]}
          labels={optionsRef.current.codeLabels}
          className={BLOCK_FADE}
        />
      );
    },
    img: ({ ...props }) => <img {...cleanProps(props)} className="max-w-full rounded-md" />,
    input: ({ ...props }) => (
      <input {...cleanProps(props)} className="mr-1.5 align-middle accent-accent-base" />
    ),
  };
}

/**
 * Renders assistant answers as GitHub Flavored Markdown with bdesign
 * typography and surfaces. Raw HTML is ignored; link URLs pass a scheme
 * allowlist; fenced code renders through CodeBlock; links to `citation:<id>`
 * resolve through `citations` to InlineCitation. Newly mounted blocks fade in
 * with the stream-in token, committed tokens flash once with markdown-flash,
 * and `streaming` adds blur-in for newly arrived plain-text units (code,
 * tables, raw HTML, math and SVG are skipped) plus the trailing caret unless
 * `caret` is false. Reduced motion removes blur, fades and blink and keeps a
 * static accent container on flashed tokens.
 */
export function Markdown({
  children,
  citations,
  streaming = false,
  caret = true,
  flash = false,
  codeLabels,
  className,
}: MarkdownProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const blurDuration = useMotionMilliseconds("blur-in", BLUR_IN_FALLBACK_DURATION_MS, rootRef);
  const blurActive = streaming && !reducedMotion;
  const blurTracker = useStreamingBlurTracker(children, blurActive);
  const remarkPlugins = useMemo<MarkdownRemarkPlugins>(
    () =>
      blurActive
        ? [
            remarkGfm,
            streamingBlurPlugin(
              blurTracker.prefixLength,
              blurDuration,
            ) as MarkdownRemarkPlugins[number],
          ]
        : BASE_REMARK_PLUGINS,
    [blurActive, blurTracker.prefixLength, blurDuration],
  );
  const optionsRef = useRef<MarkdownOptions>({ citations, flash, codeLabels });
  optionsRef.current = { citations, flash, codeLabels };
  const components = useMemo(() => buildComponents(optionsRef), []);

  return (
    <div
      ref={rootRef}
      data-markdown=""
      data-streaming={streaming ? "true" : undefined}
      aria-busy={streaming ? true : undefined}
      className={cn(
        "flex min-w-0 flex-col gap-3 font-sans text-body-md text-content-primary wrap-anywhere",
        className,
      )}
    >
      <ReactMarkdown
        key={blurTracker.generation}
        remarkPlugins={remarkPlugins}
        skipHtml
        urlTransform={safeMarkdownUrl}
        components={components}
      >
        {children}
      </ReactMarkdown>
      {streaming && caret ? (
        <span className="-mt-1.5 flex h-4 items-center" aria-hidden="true">
          <span
            data-chat-caret=""
            className="inline-block h-4 w-2 bg-content-primary motion-safe:animate-chat-caret motion-reduce:animate-none"
          />
        </span>
      ) : null}
    </div>
  );
}
