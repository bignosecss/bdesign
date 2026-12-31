"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "../components/Button/Button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../components/Tooltip/Tooltip";
import { cn } from "./cn";

export type CopyState = "idle" | "copied" | "failed";

export type CopyButtonLabels = {
  /** Label at rest; the compact tier keeps this visible through feedback states. */
  copy: string;
  /** Announced label after a successful copy, also shown by the page-level tier. */
  copied: string;
  /** Announced label after a failed copy, also shown by the page-level tier. */
  failed: string;
  /** Accessible name at rest; state labels prefix it unless an aria template is given. */
  ariaLabel?: string;
  /** Full accessible name when copied. Defaults to `${copied}: ${ariaLabel}` when given. */
  copiedAria?: string;
  /** Full accessible name when failed. Defaults to `${failed}: ${ariaLabel}` when given. */
  failedAria?: string;
};

/** Every copy action tier's complete icon + label group shares one 8px gap. */
export const copyActionGapClass = "gap-2";

/** Compact inline copy action: 28px tall, 14px glyph, 8px gap, 8px padding. */
export const compactActionClass =
  "md-state inline-flex shrink-0 items-center justify-center rounded-full text-label-sm whitespace-nowrap transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring [--overlay-color:var(--content-primary)]";

export const compactActionIdleClass = "text-content-secondary hover:text-content-primary";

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

function CopyContentStack({
  labels,
  visibleLabel,
  icon,
}: {
  labels: CopyButtonLabels;
  visibleLabel: string;
  icon: ReactNode;
}) {
  const states = [labels.copy, labels.copied, labels.failed];
  return (
    <span className="grid justify-items-center">
      {states.map((label, index) => (
        <span
          key={index}
          className={cn(
            "invisible col-start-1 row-start-1 inline-flex items-center",
            copyActionGapClass,
          )}
          aria-hidden="true"
        >
          {icon}
          <span>{label}</span>
        </span>
      ))}
      <span className={cn("col-start-1 row-start-1 inline-flex items-center", copyActionGapClass)}>
        {icon}
        <span data-copy-label="">{visibleLabel}</span>
      </span>
    </span>
  );
}

/**
 * The single copy action rendered by CodeBlock, Terminal, docs inline
 * controls and docs page-level buttons. Both tiers share one 8px icon-to-label
 * gap, the same glyphs, state labels, timers, failure retry and live-region
 * contract:
 *
 * - `size="compact"` (default): 28px tall (28×28 icon-only, 44px on coarse
 *   pointers), 14px glyph, 8px padding, natural width with no reserved slack;
 *   the visible label stays at `labels.copy` while the glyph and ink swap:
 *   idle content.secondary; copied accent.text with a check glyph; failed
 *   error.base with an error glyph, still clickable. Pointer/focus feedback is
 *   the shared md-state layer (hover 8%, focus 10%, active 12% of the neutral
 *   overlay color) and stays visible through copied and failed states. State is
 *   announced through the state-aware aria-label and sr-only `role="status"`;
 *   `data-copy-size="compact"`.
 * - `size="button"`: the 48px `Button` md tier (tonal by default or filled),
 *   keeping its role ink on success and its geometry; width is fixed to the
 *   widest of the idle, copied and failed complete icon + label groups through
 *   stacked cells, so each state keeps its icon and label together and any
 *   reserved width sits outside the visible group; `data-copy-size="button"`.
 *   `failedClassName` can ink the failure in error.base, and
 *   `failedAriaDescription` adds a retry hint while failed.
 *
 * `labels.ariaLabel` is optional: controls that own a unique visible label use
 * it as their accessible name and omit the override, while compact controls
 * pass state-aware aria templates. `data-copy-state` exposes the state to
 * contract tests.
 */
export function CopyButton({
  text,
  labels,
  size = "compact",
  buttonVariant = "tonal",
  iconOnly = false,
  timeout = 2000,
  className,
  failedClassName,
  failedAriaDescription,
}: {
  /** Text to copy, or an async loader resolved at click time (for fetched content). */
  text: string | (() => Promise<string>);
  labels: CopyButtonLabels;
  /** `"compact"` is the 28px inline action; `"button"` is the 48px page-level `Button`. */
  size?: "compact" | "button";
  /** Button role when `size="button"`. Defaults to `"tonal"`. */
  buttonVariant?: "tonal" | "filled";
  /** Renders a 28px icon-only compact action; `labels.ariaLabel` carries its context. */
  iconOnly?: boolean;
  timeout?: number;
  /** Extra classes on the compact wrapper or the page-level `Button`. */
  className?: string;
  /** Extra classes applied only while failed on the page-level `Button`. */
  failedClassName?: string;
  /** `aria-description` applied only while failed on the page-level `Button`. */
  failedAriaDescription?: string;
}) {
  const { state, announcement, report } = useCopyFeedback(timeout, 4000);
  const copied = state === "copied";
  const failed = state === "failed";
  const isButton = size === "button";
  const showLabel = isButton || !iconOnly;
  const visibleLabel = copied ? labels.copied : failed ? labels.failed : labels.copy;
  const ariaLabel = copied
    ? (labels.copiedAria ??
      (labels.ariaLabel ? `${labels.copied}: ${labels.ariaLabel}` : undefined))
    : failed
      ? (labels.failedAria ??
        (labels.ariaLabel ? `${labels.failed}: ${labels.ariaLabel}` : undefined))
      : labels.ariaLabel;
  const iconClassName = isButton ? "size-4 shrink-0" : undefined;

  async function handleCopy() {
    let ok = false;
    try {
      const value = typeof text === "function" ? await text() : text;
      ok = await copyText(value);
    } catch {
      ok = false;
    }
    report(ok, ok ? labels.copied : labels.failed);
  }

  const icon = copied ? (
    <CheckIcon className={iconClassName} />
  ) : failed ? (
    <ErrorIcon className={iconClassName} />
  ) : (
    <CopyIcon className={iconClassName} />
  );
  const status = (
    <span role="status" aria-live="polite" className="sr-only">
      {announcement}
    </span>
  );

  if (isButton) {
    return (
      <>
        <Button
          variant={buttonVariant}
          size="md"
          onClick={handleCopy}
          aria-label={ariaLabel}
          aria-description={failed ? failedAriaDescription : undefined}
          data-copy-state={state}
          data-copy-size="button"
          className={cn(copyActionGapClass, failed && failedClassName, className)}
        >
          {showLabel ? (
            <CopyContentStack labels={labels} visibleLabel={visibleLabel} icon={icon} />
          ) : (
            icon
          )}
        </Button>
        {status}
      </>
    );
  }

  const button = (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel}
      data-copy-state={state}
      data-copy-size="compact"
      className={cn(
        compactActionClass,
        copyActionGapClass,
        iconOnly ? "size-7 pointer-coarse:size-11" : "h-7 px-2 pointer-coarse:h-11",
        copied ? "text-accent-text" : failed ? "text-error-base" : compactActionIdleClass,
      )}
    >
      {icon}
      {showLabel ? <span data-copy-label="">{labels.copy}</span> : null}
    </button>
  );

  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      {iconOnly ? (
        <Tooltip>
          <TooltipTrigger closeOnClick={false} render={button} />
          <TooltipContent>{visibleLabel}</TooltipContent>
        </Tooltip>
      ) : (
        button
      )}
      {status}
    </span>
  );
}
