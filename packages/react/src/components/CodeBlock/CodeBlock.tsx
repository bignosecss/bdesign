"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "../../lib/cn";

export type CodeBlockLabels = {
  /** Visible copy button label at rest. Defaults to "Copy code". */
  copy?: string;
  /** Visible label and announcement after a successful copy. Defaults to "Copied". */
  copied?: string;
  /** Visible label and announcement after a failed copy. Defaults to "Copy failed". */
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

const COPY_RESET_MS = 2000;

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
      <rect
        x="5.5"
        y="5.5"
        width="7"
        height="8"
        rx="1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
      <path
        d="M3.5 8.5l3 3 6-6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * A bordered code surface with a language label and copy button. The button
 * writes through the Async Clipboard API, reports copied or failed in a live
 * region, keeps its width fixed, and stays clickable while feedback is shown.
 * The fixed width is the widest of the copy, copied and failed labels, so keep
 * custom or localized labels similar in width for a compact idle pill.
 * Line numbers are aria-hidden so copied and read text stays the code alone.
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
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const displayCode = code.endsWith("\n") ? code.slice(0, -1) : code;
  const lines = displayCode.split("\n");

  const report = (ok: boolean) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setState(ok ? "copied" : "failed");
    timerRef.current = setTimeout(() => setState("idle"), COPY_RESET_MS);
  };

  const copy = async () => {
    let ok = true;
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard) {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(displayCode);
    } catch {
      ok = false;
    }
    report(ok);
  };

  const copied = state === "copied";
  const failed = state === "failed";
  const visibleLabel = copied ? copiedText : failed ? failedText : copyText;
  const ariaLabel = copied ? copiedText : failed ? failedText : ariaText;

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
        <span className="inline-flex shrink-0 items-center">
          <button
            type="button"
            onClick={copy}
            aria-label={ariaLabel}
            className={cn(
              "inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-full px-2 text-label-sm whitespace-nowrap",
              "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
              copied
                ? "text-accent-text"
                : failed
                  ? "text-error-base"
                  : "text-content-secondary hover:bg-surface-raised-high hover:text-content-primary",
            )}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span className="grid justify-items-center">
              <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                {copyText}
              </span>
              <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                {copiedText}
              </span>
              <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                {failedText}
              </span>
              <span className="col-start-1 row-start-1">{visibleLabel}</span>
            </span>
          </button>
          <span role="status" aria-live="polite" className="sr-only">
            {copied ? copiedText : failed ? failedText : ""}
          </span>
        </span>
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
