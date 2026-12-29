"use client";

import { getUi } from "@/lib/content/ui";
import { useLocale } from "@/lib/use-locale";
import { CopyButton, type CopyButtonLabels } from "../../../packages/react/src/lib/copy-button";

/**
 * Primary DESIGN.md action: the shared CopyButton in its page-level `button`
 * tier (`filled` md). Stacked idle/copied/failed complete content groups hold
 * the width and keep the 8px icon-to-label gap, so the adjacent raw link does
 * not move when the visible label swaps.
 */
export function DesignMdCopyButton({ text, label }: { text: string; label: string }) {
  const ui = getUi(useLocale());
  const labels: CopyButtonLabels = {
    copy: label,
    copied: ui.copy.copied,
    failed: ui.copy.copyFailed,
  };
  return <CopyButton text={text} labels={labels} size="button" buttonVariant="filled" />;
}
