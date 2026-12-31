"use client";

import { getUi } from "@/lib/content/ui";
import { formatMessage } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { CopyButton } from "./copy-button";

/**
 * Borderless highlighted code block on a raised surface fill. The header row
 * carries the label and a fixed-width copy control; code wider than the reading
 * column scrolls horizontally inside the block.
 */
export function CodeBlock({
  html,
  code,
  title,
  copyLabel,
}: {
  html: string;
  code: string;
  title?: string;
  copyLabel?: string;
}) {
  const locale = useLocale();
  const ui = getUi(locale);
  const label = title ?? "tsx";
  return (
    <div
      data-md-label={label}
      data-docs-code-block=""
      className="min-w-0 overflow-hidden rounded-lg bg-surface-raised"
    >
      <div className="flex items-center justify-between gap-2 py-2 ps-4 pe-2">
        <span
          data-md-ignore
          className="min-w-0 truncate font-mono text-caption text-content-secondary"
        >
          {label}
        </span>
        <CopyButton
          text={code}
          label={ui.copy.copy}
          ariaLabel={formatMessage(ui.copy.copyCodeAria, { title: copyLabel ?? label })}
        />
      </div>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
