"use client";

import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import { formatMessage } from "@/lib/i18n";
import { useCopyState } from "@/lib/use-copy";
import { useLocale } from "@/lib/use-locale";

/**
 * Copies `text` with the Async Clipboard API. The button keeps one fixed-width
 * row and swaps its icon and label in place, while an sr-only role="status"
 * region announces the localized copied/failed message. Repeated clicks restart
 * the timer; the aria-label follows the visible label so label-in-name holds in
 * every state.
 */
export function CopyButton({
  text,
  label,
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
  const locale = useLocale();
  const ui = getUi(locale);
  const { state, announcement, report } = useCopyState(timeout);
  const copied = state === "copied";
  const visibleLabel = label ?? ui.copy.copy;
  const accessibleContext = ariaLabel ?? visibleLabel;
  const currentAriaLabel =
    state === "copied"
      ? formatMessage(ui.copy.copiedAria, { context: accessibleContext })
      : state === "failed"
        ? formatMessage(ui.copy.failedAria, { context: accessibleContext })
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
          "inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-full px-2 text-label-sm whitespace-nowrap transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
          visibleLabel.length > 2 ? "w-24" : "w-20",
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
        <span>{copied ? ui.copy.copied : visibleLabel}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
