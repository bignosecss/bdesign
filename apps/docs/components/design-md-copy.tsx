"use client";

import { Button } from "@bdesign-react/Button";
import { getUi } from "@/lib/content/ui";
import { useCopyState } from "@/lib/use-copy";
import { useLocale } from "@/lib/use-locale";

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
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
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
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

function ErrorIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.75v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="11" r="0.75" fill="currentColor" />
    </svg>
  );
}

/**
 * Primary DESIGN.md action: copies the raw file text and confirms in place for
 * two seconds. The fixed minimum width keeps the adjacent raw link from moving
 * while the visible label swaps to the copied or failed state.
 */
export function DesignMdCopyButton({ text, label }: { text: string; label: string }) {
  const ui = getUi(useLocale());
  const { state, announcement, report } = useCopyState(2000);
  const visibleLabel =
    state === "copied" ? ui.copy.copied : state === "failed" ? ui.copy.copyFailed : label;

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
    <>
      <Button type="button" variant="filled" size="md" onClick={handleCopy} className="min-w-48">
        {state === "copied" ? <CheckIcon /> : state === "failed" ? <ErrorIcon /> : <CopyIcon />}
        <span>{visibleLabel}</span>
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
