"use client";

import { Heading } from "@bdesign-react/Heading";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@bdesign-react/Tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@bdesign-react/Tooltip";
import { useState, type ReactNode } from "react";
import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import { formatMessage } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { CopyButton, compactActionClass, compactActionIdleClass } from "./copy-button";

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

function TypeScriptBadge() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] bg-content-primary text-caption text-surface-default"
    >
      TS
    </span>
  );
}

/**
 * Pattern stages pass a visible Replay label and render a text action; every
 * other demo gets the icon-only reset button with the same accessible name.
 */
function ResetAction({
  label,
  ariaLabel,
  onReset,
}: {
  label?: string;
  ariaLabel: string;
  onReset: () => void;
}) {
  const ui = getUi(useLocale());
  const action = (
    <button
      type="button"
      onClick={onReset}
      aria-label={ariaLabel}
      className={cn(
        compactActionClass,
        compactActionIdleClass,
        label ? "h-7 gap-1.5 px-2 pointer-coarse:h-11" : "size-7 pointer-coarse:size-11",
      )}
    >
      <ResetIcon />
      {label ? <span>{label}</span> : null}
    </button>
  );
  if (label) return action;
  return (
    <Tooltip>
      <TooltipTrigger render={action} />
      <TooltipContent>{ui.demo.reset}</TooltipContent>
    </Tooltip>
  );
}

/**
 * One docs example: an H3 title, Preview / Code tabs above a single framed
 * panel, and a preview stage whose actions float in the frame's top-right
 * corner. The code view shares the frame, showing the demo's repository path,
 * a copy action and line-numbered source capped at 288px with internal scroll.
 * Both panels stay mounted so preview state survives a tab switch; reset
 * remounts the demo subtree through its key. `data-md-code` marks the code
 * body for the build-time Markdown converter.
 */
export function DemoPreview({
  name,
  file,
  code,
  html,
  children,
  resetLabel,
  resetAriaLabel,
}: {
  name: string;
  /** Repository path of the demo source shown in the code header. */
  file: string;
  code: string;
  html: string;
  children: ReactNode;
  /** Visible label for the reset action (for example Replay on pattern stages). */
  resetLabel?: string;
  /** Overrides the accessible name of the reset action. */
  resetAriaLabel?: string;
}) {
  const ui = getUi(useLocale());
  const [view, setView] = useState<"preview" | "code">("preview");
  const [replayKey, setReplayKey] = useState(0);

  function selectView(next: string | null) {
    setView(next === "code" ? "code" : "preview");
  }

  return (
    <section
      data-demo-preview={name}
      aria-label={formatMessage(ui.demo.sectionAria, { name })}
      className="flex min-w-0 flex-col gap-4"
    >
      <Heading level={3} size="sm" className="text-content-primary">
        {name}
      </Heading>
      <Tabs
        value={view}
        onValueChange={selectView}
        variant="underlined"
        className="flex flex-col gap-3"
      >
        <TabsList
          aria-label={formatMessage(ui.demo.tabsAria, { name })}
          className="gap-6 border-b-0"
        >
          <TabsTrigger
            value="preview"
            className="border-b-0 px-0.5 py-1 hover:text-content-primary data-[active]:border-transparent data-[active]:text-content-primary"
          >
            {ui.demo.preview}
          </TabsTrigger>
          <TabsTrigger
            value="code"
            className="border-b-0 px-0.5 py-1 hover:text-content-primary data-[active]:border-transparent data-[active]:text-content-primary"
          >
            {ui.demo.code}
          </TabsTrigger>
        </TabsList>

        <div data-demo-frame="" className="overflow-hidden rounded-lg bg-surface-raised">
          <TabsContent
            value="preview"
            keepMounted
            className="relative flex min-h-48 items-center justify-center px-6 pb-8 pt-14"
          >
            <div className="absolute right-3 top-3 flex items-center gap-2">
              <CopyButton
                text={code}
                label={ui.demo.copyCode}
                ariaLabel={formatMessage(ui.demo.copyCodeAria, { name })}
              />
              <ResetAction
                label={resetLabel}
                ariaLabel={resetAriaLabel ?? formatMessage(ui.demo.resetAria, { name })}
                onReset={() => setReplayKey((key) => key + 1)}
              />
            </div>
            <div key={replayKey} className="flex w-full min-w-0 justify-center [&>*]:min-w-0">
              {children}
            </div>
          </TabsContent>

          {/* The code panel fills the whole frame with the frame's own surface, so a short
              snippet never leaves a strip of the frame showing under its min-height. */}
          <TabsContent value="code" keepMounted className="min-h-48 bg-surface-raised pt-0">
            <div
              data-demo-code-header=""
              className="flex h-11 items-center justify-between gap-3 pr-2 pl-4"
            >
              <div className="flex min-w-0 items-center gap-2">
                <TypeScriptBadge />
                <span
                  title={file}
                  className="min-w-0 truncate font-mono text-code text-content-secondary"
                >
                  {file}
                </span>
              </div>
              <CopyButton
                iconOnly
                text={code}
                ariaLabel={formatMessage(ui.demo.copyCodeAria, { name })}
              />
            </div>
            <div
              data-demo-code
              data-md-code
              data-md-lang="tsx"
              role="region"
              aria-label={formatMessage(ui.demo.codeAria, { name })}
              tabIndex={0}
              className="max-h-72 overflow-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </TabsContent>
        </div>
      </Tabs>
    </section>
  );
}
