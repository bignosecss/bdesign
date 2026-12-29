"use client";

import { type ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { CopyButton } from "../../lib/copy-button";

export type CodeBlockLabels = {
  /** Visible copy button label; stays visible through feedback states. Defaults to "Copy code". */
  copy?: string;
  /** Announced feedback after a successful copy. Defaults to "Copied". */
  copied?: string;
  /** Announced feedback after a failed copy. Defaults to "Copy failed". */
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
  /** Localized copy feedback labels. */
  labels?: CodeBlockLabels;
};

/**
 * A bordered code surface with a language label and copy button. The button
 * follows the shared compact copy contract (see lib/copy-button): it writes
 * through the Async Clipboard API, keeps its label and width while the glyph
 * and ink report copied or failed, announces state in a live region and stays
 * clickable while feedback is shown. Line numbers are aria-hidden so copied and
 * read text stays the code alone.
 */
export function CodeBlock({
  code,
  language = "text",
  lineNumbers = false,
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

  return (
    <div
      ref={ref}
      data-code-block=""
      className={cn("min-w-0 overflow-hidden rounded-lg bg-surface-raised", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-1.5">
        <span
          data-code-language=""
          className="min-w-0 truncate font-mono text-caption text-content-secondary"
        >
          {language}
        </span>
        <CopyButton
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
            <code className="block">{displayCode}</code>
          </span>
        ) : (
          <code className="block">{displayCode}</code>
        )}
      </pre>
    </div>
  );
}
