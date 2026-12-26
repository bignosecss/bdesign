"use client";

import { Heading } from "@bdesign-react/Heading";
import { Tabs } from "@bdesign-react/Tabs";
import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { getUi } from "@/lib/content/ui";
import { formatMessage } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { CopyButton } from "./copy-button";

const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function ResetIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
      <path
        d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 3v2.6h2.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The only bordered container on a docs page: an H3 demo title above a live
 * preview frame with Preview / Code underlined tabs, copyable highlighted
 * source and a reset button that remounts the demo subtree by changing its key.
 * The code panel takes the measured preview height (at least the preview's
 * min-height) and scrolls internally, so switching views or resetting never
 * changes the frame height. `data-md-code` marks the source panel for the
 * build-time Markdown converter.
 */
export function DemoPreview({
  name,
  code,
  html,
  children,
  resetLabel,
  resetAriaLabel,
}: {
  name: string;
  code: string;
  html: string;
  children: ReactNode;
  /** Overrides the visible reset action label (for example Replay on pattern stages). */
  resetLabel?: string;
  /** Overrides the accessible name of the reset action. */
  resetAriaLabel?: string;
}) {
  const ui = getUi(useLocale());
  const [view, setView] = useState<"preview" | "code">("preview");
  const [replayKey, setReplayKey] = useState(0);
  const [previewHeight, setPreviewHeight] = useState<number | null>(null);
  const previewPanel = useRef<HTMLDivElement>(null);

  const measurePreviewHeight = useCallback(() => {
    const panel = previewPanel.current;
    // The inactive panel is hidden; keep the last visible height so the frame
    // does not collapse while the code tab is open.
    if (!panel || panel.getClientRects().length === 0) return;
    const next = Math.round(panel.getBoundingClientRect().height);
    if (next > 0) setPreviewHeight((current) => (current === next ? current : next));
  }, []);

  // Measure before paint so a fast Preview/Code switch never opens the code panel at its
  // unmeasured height.
  useLayoutEffect(() => {
    const panel = previewPanel.current;
    if (!panel) return;
    measurePreviewHeight();
    const observer = new ResizeObserver(measurePreviewHeight);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [measurePreviewHeight]);

  function selectView(next: string | null) {
    // Measure while the preview is still visible so a switch after a height
    // change whose observer callback has not run lands on the current height.
    if (next === "code") measurePreviewHeight();
    setView(next === "code" ? "code" : "preview");
  }

  return (
    <section
      data-demo-preview={name}
      aria-label={formatMessage(ui.demo.sectionAria, { name })}
      className="flex min-w-0 flex-col gap-2.5"
    >
      <Heading level={3} size="sm" className="text-content-primary">
        {name}
      </Heading>
      <div className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
        <Tabs
          value={view}
          onValueChange={selectView}
          variant="underlined"
          className="flex flex-col"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border-default px-4 pt-1.5">
            <Tabs.List
              aria-label={formatMessage(ui.demo.tabsAria, { name })}
              className="-mb-px gap-4 border-b-0"
            >
              <Tabs.Tab
                value="preview"
                className="-mb-px px-0.5 pt-1 pb-2.5 text-label-md data-[active]:border-accent-text data-[active]:text-content-primary"
              >
                {ui.demo.preview}
              </Tabs.Tab>
              <Tabs.Tab
                value="code"
                className="-mb-px px-0.5 pt-1 pb-2.5 text-label-md data-[active]:border-accent-text data-[active]:text-content-primary"
              >
                {ui.demo.code}
              </Tabs.Tab>
            </Tabs.List>
            <div className="flex shrink-0 items-center gap-1 pb-1">
              <CopyButton
                text={code}
                label={ui.demo.copyCode}
                ariaLabel={formatMessage(ui.demo.copyCodeAria, { name })}
              />
              <button
                type="button"
                aria-label={resetAriaLabel ?? formatMessage(ui.demo.resetAria, { name })}
                onClick={() => setReplayKey((key) => key + 1)}
                className={`inline-flex h-7 items-center gap-1 rounded-full px-2 text-label-sm text-content-secondary hover:bg-surface-raised hover:text-content-primary ${stateTransition} ${focusRing}`}
              >
                <ResetIcon />
                {resetLabel ?? ui.demo.reset}
              </button>
            </div>
          </div>
          <Tabs.Panel
            ref={previewPanel}
            value="preview"
            keepMounted
            className="min-h-64 bg-surface-default p-5 sm:min-h-96 sm:p-6"
          >
            <div key={replayKey} className="min-w-0">
              {children}
            </div>
          </Tabs.Panel>
          <Tabs.Panel
            value="code"
            keepMounted
            data-md-code
            style={previewHeight === null ? undefined : { height: previewHeight }}
            className="min-h-64 overflow-auto bg-surface-raised p-0"
          >
            <div className="min-w-0" dangerouslySetInnerHTML={{ __html: html }} />
          </Tabs.Panel>
        </Tabs>
      </div>
    </section>
  );
}
