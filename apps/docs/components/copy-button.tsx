"use client";

import { getUi } from "@/lib/content/ui";
import { formatMessage } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import {
  CopyButton as SharedCopyButton,
  type CopyButtonLabels,
} from "../../../packages/react/src/lib/copy-button";

export {
  CheckIcon,
  CopyIcon,
  ErrorIcon,
  compactActionClass,
  compactActionIdleClass,
  copyText,
  type CopyState,
} from "../../../packages/react/src/lib/copy-button";

/**
 * Docs localization adapter over the shared copy core. The core owns the
 * compact 28px layout, stacked-width cells, glyphs, colors, timers, failure
 * retry and `data-copy-*` hooks; this wrapper supplies localized labels and
 * aria templates. All docs inline copy controls render this component, and
 * `scripts/check-copy-contract.mjs` rejects clipboard writes or compact copy
 * markup outside the shared core (DECISIONS D47).
 */
export function CopyButton({
  text,
  label,
  ariaLabel,
  iconOnly = false,
  timeout = 2000,
  className,
}: {
  text: string;
  label?: string;
  ariaLabel?: string;
  /** Renders a 28px icon-only action; pass an `ariaLabel` for its context. */
  iconOnly?: boolean;
  timeout?: number;
  className?: string;
}) {
  const ui = getUi(useLocale());
  const idleLabel = label ?? ui.copy.copy;
  const context = ariaLabel ?? idleLabel;
  const labels: CopyButtonLabels = {
    copy: idleLabel,
    copied: ui.copy.copied,
    failed: ui.copy.copyFailed,
    ariaLabel: context,
    copiedAria: formatMessage(ui.copy.copiedAria, { context }),
    failedAria: formatMessage(ui.copy.failedAria, { context }),
  };
  return (
    <SharedCopyButton
      text={text}
      labels={labels}
      iconOnly={iconOnly}
      timeout={timeout}
      className={className}
    />
  );
}
