"use client";

import { CopyButton } from "./copy-button";

/**
 * Borderless highlighted code block on a raised surface fill. The header row
 * carries the label and a fixed-width copy control; code wider than the reading
 * column scrolls horizontally inside the block.
 */
export function CodeBlock({ html, code, title }: { html: string; code: string; title?: string }) {
  return (
    <div
      data-md-label={title ?? "tsx"}
      className="min-w-0 overflow-hidden rounded-lg bg-surface-raised"
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-2.5 pb-0.5">
        <span
          data-md-ignore
          className="min-w-0 truncate font-mono text-caption text-content-secondary"
        >
          {title ?? "tsx"}
        </span>
        <CopyButton text={code} label="复制" ariaLabel={`复制代码：${title ?? "tsx"}`} />
      </div>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
