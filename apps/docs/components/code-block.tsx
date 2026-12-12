"use client";

import { Button } from "@bignosecss/bdesign-react";
import { useState } from "react";

export function CodeBlock({ html, code, title }: { html: string; code: string; title?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border-default">
      <div className="flex items-center justify-between gap-2 border-b border-border-default bg-surface-muted px-3 py-1">
        <span className="text-label-sm text-content-secondary">{title ?? "tsx"}</span>
        <Button variant="text" size="sm" onClick={copy} aria-label="复制代码">
          {copied ? "已复制" : "复制"}
        </Button>
      </div>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
