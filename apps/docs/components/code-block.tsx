"use client";

import { CopyButton } from "./copy-button";

export function CodeBlock({ html, code, title }: { html: string; code: string; title?: string }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-border-default">
      <div className="flex items-center justify-between gap-2 border-b border-border-default bg-surface-muted px-3 py-1.5">
        <span className="min-w-0 truncate text-label-sm text-content-secondary">
          {title ?? "tsx"}
        </span>
        <CopyButton text={code} label="复制" ariaLabel={`复制 ${title ?? "tsx"} 代码`} />
      </div>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
