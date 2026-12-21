"use client";

import { cn } from "@/lib/cn";
import { CopyButton } from "./copy-button";

/**
 * Highlighted code frame with a copy button. Inside the docs reading area it breaks out to the
 * full article width by default; pass `breakout={false}` when a wider parent grid already spans
 * the area, such as the component Do/Don't columns. Outside the reading area `.bd-breakout` is
 * inert, so landing usage is unaffected.
 */
export function CodeBlock({
  html,
  code,
  title,
  breakout = true,
}: {
  html: string;
  code: string;
  title?: string;
  breakout?: boolean;
}) {
  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border border-border-default",
        breakout && "bd-breakout",
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border-default bg-surface-muted px-3 py-1.5">
        <span className="min-w-0 truncate text-label-sm text-content-secondary">
          {title ?? "tsx"}
        </span>
        <CopyButton text={code} label="复制" ariaLabel={`复制代码：${title ?? "tsx"}`} />
      </div>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
