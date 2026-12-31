"use client";

import { type ComponentProps, useEffect, useState } from "react";
import { cn } from "../../lib/cn";
import { CopyButton } from "../../lib/copy-button";
import { highlightCode, isPlainLanguage, type HighlightedLines } from "../../lib/highlight";

export type CodeBlockLabels = {
  /** Copy label used for the tooltip and accessible name; feedback states replace it while hovering. Defaults to "Copy code". */
  copy?: string;
  /** Tooltip and announcement after a successful copy. Defaults to "Copied". */
  copied?: string;
  /** Tooltip and announcement after a failed copy. Defaults to "Copy failed". */
  failed?: string;
  /** Accessible name of the copy button at rest. Defaults to the copy label. */
  ariaLabel?: string;
};

export type CodeBlockProps = Omit<ComponentProps<"div">, "children"> & {
  /** Code text to display and copy. Required. */
  code: string;
  /** Language label shown in the header. Defaults to "text". */
  language?: string;
  /** Show a non-selectable line-number gutter beside the code. Defaults to false. */
  lineNumbers?: boolean;
  /**
   * Syntax-highlight the code with the lazy Shiki tokenizer. Defaults to true;
   * plain labels, unknown languages and load failures keep plain code.
   */
  highlight?: boolean;
  /** Localized copy feedback labels. */
  labels?: CodeBlockLabels;
};

type HighlightedSource = {
  code: string;
  language: string;
  lines: HighlightedLines;
};

/**
 * A bordered code surface with a language label and copy button. The button
 * follows the shared compact copy contract (see lib/copy-button): it writes
 * through the Async Clipboard API, keeps its label and width while the glyph
 * and ink report copied or failed, announces state in a live region and stays
 * clickable while feedback is shown. Line numbers are aria-hidden so copied and
 * read text stays the code alone. When Shiki is enabled, token colors resolve
 * through `--shiki-*` variables mapped to semantic tokens in rich-content.css,
 * so the theme switches without re-tokenizing; until highlighting resolves (or
 * when it fails) the same text renders plain, with identical layout.
 */
export function CodeBlock({
  code,
  language = "text",
  lineNumbers = false,
  highlight = true,
  labels,
  className,
  ref,
  ...props
}: CodeBlockProps) {
  const copyText = labels?.copy ?? "Copy code";
  const copiedText = labels?.copied ?? "Copied";
  const failedText = labels?.failed ?? "Copy failed";
  const ariaText = labels?.ariaLabel ?? copyText;
  const displayCode = code.endsWith("\n") ? code.slice(0, -1) : code;
  const lines = displayCode.split("\n");
  const [highlighted, setHighlighted] = useState<HighlightedSource | null>(null);

  useEffect(() => {
    if (!highlight || isPlainLanguage(language) || !displayCode) return;
    let cancelled = false;
    void highlightCode(displayCode, language).then((tokens) => {
      if (!cancelled && tokens) setHighlighted({ code: displayCode, language, lines: tokens });
    });
    return () => {
      cancelled = true;
    };
  }, [displayCode, language, highlight]);

  const tokens =
    highlighted && highlighted.code === displayCode && highlighted.language === language
      ? highlighted.lines
      : null;
  const highlightedLines = tokens && tokens.length === lines.length ? tokens : null;

  const content = highlightedLines
    ? highlightedLines.map((line, lineIndex) => (
        <span key={lineIndex} data-code-line="" className="block">
          {line.map((token, tokenIndex) => (
            <span
              key={tokenIndex}
              style={token.color ? { color: token.color } : undefined}
              data-code-token=""
            >
              {token.content}
            </span>
          ))}
        </span>
      ))
    : displayCode;

  return (
    <div
      ref={ref}
      data-code-block=""
      data-code-highlighted={highlightedLines ? "true" : undefined}
      className={cn("min-w-0 overflow-hidden rounded-lg bg-surface-raised", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-2 py-2 ps-4 pe-2">
        <span
          data-code-language=""
          className="min-w-0 truncate font-mono text-caption text-content-secondary"
        >
          {language}
        </span>
        <CopyButton
          iconOnly
          text={displayCode}
          labels={{ copy: copyText, copied: copiedText, failed: failedText, ariaLabel: ariaText }}
        />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-code text-content-primary">
        {lineNumbers ? (
          <span className="flex min-w-max">
            <span
              aria-hidden="true"
              data-code-line-numbers=""
              className="flex shrink-0 flex-col pr-3 text-right text-content-secondary select-none"
            >
              {lines.map((_, index) => (
                <span key={index}>{index + 1}</span>
              ))}
            </span>
            <code className="block">{content}</code>
          </span>
        ) : (
          <code className="block">{content}</code>
        )}
      </pre>
    </div>
  );
}
