"use client";

import { cn } from "@/lib/cn";
import { useCopyState } from "@/lib/use-copy";

/**
 * Copies `text` with the Async Clipboard API. The button keeps one fixed-width
 * row and swaps its icon and label in place ("复制" or "复制代码" to "已复制"),
 * while an sr-only role="status" region announces "已复制" or "复制失败". Repeated
 * clicks restart the timer; the aria-label follows the visible label so
 * label-in-name holds in every state.
 */
export function CopyButton({
  text,
  label = "复制",
  ariaLabel,
  timeout = 2000,
  className,
}: {
  text: string;
  label?: string;
  ariaLabel?: string;
  timeout?: number;
  className?: string;
}) {
  const { state, announcement, report } = useCopyState(timeout);
  const copied = state === "copied";
  const accessibleContext = ariaLabel ?? label;
  const currentAriaLabel =
    state === "copied"
      ? `已复制：${accessibleContext}`
      : state === "failed"
        ? `复制失败：${accessibleContext}`
        : accessibleContext;

  async function handleCopy() {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    report(ok);
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={currentAriaLabel}
        className={cn(
          "inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-sm px-2 text-label-sm whitespace-nowrap transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
          label.length > 2 ? "w-24" : "w-20",
          copied
            ? "text-accent-text"
            : state === "failed"
              ? "text-error-base"
              : "text-content-secondary hover:bg-surface-raised-high hover:text-content-primary",
        )}
      >
        {copied ? (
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
        ) : (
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
        )}
        <span>{copied ? "已复制" : label}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
