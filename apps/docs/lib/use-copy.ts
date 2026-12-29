"use client";

import { getUi } from "@/lib/content/ui";
import { useCopyFeedback, type CopyState } from "../../../packages/react/src/lib/copy-button";

export type { CopyState };

function currentCopyLabels() {
  const lang = typeof document === "undefined" ? "en" : document.documentElement.lang;
  const ui = getUi(lang === "zh-CN" ? "zh-CN" : "en");
  return ui.copy;
}

/**
 * Docs-facing wrapper over the shared copy-feedback timer: supplies localized
 * copied/failed announcements and lets a domain-specific caller pass its own
 * message (token swatches). The timer, repeat-click restart and repeated
 * announcement guard live in the shared core (`lib/copy-button.tsx`).
 */
export function useCopyState(timeout = 2000, failureTimeout = 4000) {
  const { state, announcement, report } = useCopyFeedback(timeout, failureTimeout);

  function reportLocalized(ok: boolean, message?: string) {
    const labels = currentCopyLabels();
    report(ok, message ?? (ok ? labels.copied : labels.copyFailed));
  }

  return { state, announcement, report: reportLocalized };
}
