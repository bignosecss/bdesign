"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";

export type CopyState = "idle" | "copied" | "failed";

export type CopyButtonLabels = {
  /** Visible label at rest. */
  copy: string;
  /** Visible label and announcement after a successful copy. */
  copied: string;
  /** Visible label and announcement after a failed copy. */
  failed: string;
  /** Accessible name at rest; state labels prefix it unless an aria template is given. */
  ariaLabel: string;
  /** Full accessible name when copied. Defaults to `${copied}: ${ariaLabel}`. */
  copiedAria?: string;
  /** Full accessible name when failed. Defaults to `${failed}: ${ariaLabel}`. */
  failedAria?: string;
};

/** Compact inline copy action: 28px tall, 14px glyph, 6px gap, 8px padding. */
export const compactActionClass =
  "inline-flex shrink-0 items-center justify-center rounded-full text-label-sm whitespace-nowrap transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export const compactActionIdleClass =
  "text-content-secondary hover:bg-surface-raised-high hover:text-content-primary";

/** Page-wide last message; screen readers skip identical consecutive status text. */
let lastAnnouncement = "";

/** Writes text through the Async Clipboard API; returns false instead of throwing. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      throw new Error("clipboard unavailable");
    }
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Shared copy-feedback timer and live-region message for every copy action.
 * `report` starts the 2s success or 4s failure reset (configurable), restarts
 * the timer on repeated calls and appends a no-break space when the same
 * message repeats so assistive tech announces it again.
 */
export function useCopyFeedback(timeout = 2000, failureTimeout = 4000) {
  const [state, setState] = useState<CopyState>("idle");
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function report(ok: boolean, message: string) {
    let text = message;
    if (text === lastAnnouncement) text += "\u00A0";
    lastAnnouncement = text;
    setState(ok ? "copied" : "failed");
    setAnnouncement(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        setState("idle");
        setAnnouncement("");
      },
      ok ? timeout : failureTimeout,
    );
  }

  return { state, announcement, report };
}

export function CopyIcon({ className = "size-3.5 shrink-0" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      className={className}
    >
      <rect x="5.5" y="5.5" width="7" height="8" rx="1.5" strokeWidth="1.25" />
      <path
        d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CheckIcon({ className = "size-3.5 shrink-0" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      className={className}
    >
      <path
        d="M3.5 8.5l3 3 6-6.5"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ErrorIcon({ className = "size-3.5 shrink-0" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      className={className}
    >
      <circle cx="8" cy="8" r="6" strokeWidth="1.5" />
      <path d="M8 4.75v4" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="11" r="0.75" fill="currentColor" />
    </svg>
  );
}

/**
 * The single copy action rendered by CodeBlock, Terminal and the docs
 * `CopyButton`. It holds the compact contract: width fixed to the widest of
 * the idle, copied and failed labels through stacked cells; 28px height
 * (28×28 icon-only, 44px on coarse pointers); 14px glyph; 6px gap and 8px
 * padding; idle content.secondary with surface.raised-high hover; copied
 * accent.text with a check glyph; failed error.base with an error glyph and
 * visible failed label, still clickable; state-aware aria-label; sr-only
 * role="status" announcement; 2s success / 4s failure timer that restarts on
 * repeat clicks. `data-copy-state` and `data-copy-size="compact"` expose the
 * state and size class to contract tests.
 */
export function CopyButton({
  text,
  labels,
  iconOnly = false,
  timeout = 2000,
  className,
}: {
  text: string;
  labels: CopyButtonLabels;
  /** Renders a 28px icon-only action; `labels.ariaLabel` carries its context. */
  iconOnly?: boolean;
  timeout?: number;
  className?: string;
}) {
  const { state, announcement, report } = useCopyFeedback(timeout, 4000);
  const copied = state === "copied";
  const failed = state === "failed";
  const visibleLabel = copied ? labels.copied : failed ? labels.failed : labels.copy;
  const ariaLabel = copied
    ? (labels.copiedAria ?? `${labels.copied}: ${labels.ariaLabel}`)
    : failed
      ? (labels.failedAria ?? `${labels.failed}: ${labels.ariaLabel}`)
      : labels.ariaLabel;

  async function handleCopy() {
    const ok = await copyText(text);
    report(ok, ok ? labels.copied : labels.failed);
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={ariaLabel}
        data-copy-state={state}
        data-copy-size="compact"
        className={cn(
          compactActionClass,
          iconOnly ? "size-7 pointer-coarse:size-11" : "h-7 gap-1.5 px-2 pointer-coarse:h-11",
          copied ? "text-accent-text" : failed ? "text-error-base" : compactActionIdleClass,
        )}
      >
        {copied ? <CheckIcon /> : failed ? <ErrorIcon /> : <CopyIcon />}
        {iconOnly ? null : (
          <span className="grid justify-items-center">
            <span className="invisible col-start-1 row-start-1" aria-hidden="true">
              {labels.copy}
            </span>
            <span className="invisible col-start-1 row-start-1" aria-hidden="true">
              {labels.copied}
            </span>
            <span className="invisible col-start-1 row-start-1" aria-hidden="true">
              {labels.failed}
            </span>
            <span className="col-start-1 row-start-1">{visibleLabel}</span>
          </span>
        )}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
