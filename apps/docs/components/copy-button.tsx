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
 * Docs localization adapter over the shared copy core for compact inline copy
 * controls. The core owns the 28px and page-level 48px layouts, shared 8px
 * icon-to-label gap, label-stable compact tier, stacked complete content groups
 * on page-level buttons, glyphs, colors, timers, failure retry and
 * `data-copy-*` hooks; this wrapper supplies localized labels and aria
 * templates. Page-level docs copy buttons render the shared core directly with
 * `size="button"`. `scripts/check-copy-contract.mjs` rejects clipboard writes or
 * hand-built copy markup outside the shared core (DECISIONS D47, D51, D52).
 */
/**
 * Umami click-tracking metadata placed on a wrapper around a copy control.
 * The tracker reads `data-umami-event` and `data-umami-event-*` from the nearest
 * ancestor of the clicked element, so no JavaScript hook is needed here.
 */
export type CopyTrack = {
  event: string;
  data?: {
    command?: string;
    manager?: string;
    component?: string;
    step?: string;
    label?: string;
  };
};

export function CopyButton({
  text,
  label,
  ariaLabel,
  iconOnly = false,
  timeout = 2000,
  className,
  track,
}: {
  text: string;
  label?: string;
  ariaLabel?: string;
  /** Renders a 28px icon-only action; pass an `ariaLabel` for its context. */
  iconOnly?: boolean;
  timeout?: number;
  className?: string;
  /** Optional analytics metadata; wraps the control in a click-tracking span. */
  track?: CopyTrack;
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
  const button = (
    <SharedCopyButton
      text={text}
      labels={labels}
      iconOnly={iconOnly}
      timeout={timeout}
      className={className}
    />
  );
  if (!track) return button;
  return (
    <span
      data-umami-event={track.event}
      data-umami-event-command={track.data?.command}
      data-umami-event-manager={track.data?.manager}
      data-umami-event-component={track.data?.component}
      data-umami-event-step={track.data?.step}
      data-umami-event-label={track.data?.label}
    >
      {button}
    </span>
  );
}
