"use client";

import { Button } from "@bdesign-react/Button";
import { getUi } from "@/lib/content/ui";
import { useCopyState } from "@/lib/use-copy";
import { CheckIcon, CopyIcon, ErrorIcon, copyText } from "./copy-button";
import { useLocale } from "@/lib/use-locale";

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
    report(await copyText(text));
  }

  return (
    <>
      <Button
        type="button"
        variant="filled"
        size="md"
        onClick={handleCopy}
        data-copy-state={state}
        data-copy-size="button"
        className="min-w-48"
      >
        {state === "copied" ? (
          <CheckIcon className="size-4 shrink-0" />
        ) : state === "failed" ? (
          <ErrorIcon className="size-4 shrink-0" />
        ) : (
          <CopyIcon className="size-4 shrink-0" />
        )}
        <span>{visibleLabel}</span>
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
