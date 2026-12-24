"use client";

import { Button, Tabs } from "@pterosaurscannotfly/bdesign-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CopyButton } from "./copy-button";

/**
 * Bordered live-demo frame: 预览 / 代码 Tabs, copyable highlighted source and a
 * reset button that remounts the demo subtree by changing its key. The frame
 * stays in the docs reading column so examples align with the section heading
 * and surrounding copy. The code panel takes the measured preview height (at
 * least the preview's min-height) and scrolls internally, so switching views or
 * resetting never changes the frame height.
 */
export function DemoPreview({
  name,
  code,
  html,
  children,
}: {
  name: string;
  code: string;
  html: string;
  children: ReactNode;
}) {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [replayKey, setReplayKey] = useState(0);
  const [previewHeight, setPreviewHeight] = useState<number | null>(null);
  const previewPanel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = previewPanel.current;
    if (!panel) return;
    const measure = () => {
      // The inactive panel is hidden; keep the last visible height so the frame
      // does not collapse while the code tab is open.
      if (panel.getClientRects().length === 0) return;
      const next = Math.round(panel.getBoundingClientRect().height);
      if (next > 0) setPreviewHeight((current) => (current === next ? current : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      data-demo-preview={name}
      aria-label={`${name} 示例`}
      className="overflow-hidden rounded-lg border border-border-default bg-surface-default"
    >
      <Tabs
        value={view}
        onValueChange={(next) => setView(next === "code" ? "code" : "preview")}
        variant="filled"
        className="flex flex-col"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-default bg-surface-default px-3 py-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="truncate font-mono text-label-sm text-content-secondary">{name}</span>
            <Tabs.List aria-label={`${name} 展示方式`}>
              <Tabs.Tab value="preview">预览</Tabs.Tab>
              <Tabs.Tab value="code">代码</Tabs.Tab>
            </Tabs.List>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <CopyButton text={code} label="复制代码" ariaLabel={`复制代码：${name}`} />
            <Button
              type="button"
              variant="text"
              size="sm"
              onClick={() => setReplayKey((key) => key + 1)}
              aria-label={`重置 ${name} 示例`}
            >
              重置
            </Button>
          </div>
        </div>
        <Tabs.Panel
          ref={previewPanel}
          value="preview"
          keepMounted
          className="min-h-64 bg-surface-default p-6"
        >
          <div key={replayKey} className="min-w-0">
            {children}
          </div>
        </Tabs.Panel>
        <Tabs.Panel
          value="code"
          keepMounted
          style={previewHeight === null ? undefined : { height: previewHeight }}
          className="min-h-64 overflow-auto bg-surface-muted p-0"
        >
          <div className="min-w-0" dangerouslySetInnerHTML={{ __html: html }} />
        </Tabs.Panel>
      </Tabs>
    </section>
  );
}
