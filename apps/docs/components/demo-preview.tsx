"use client";

import { Button } from "@bdesign-react/Button";
import { Heading } from "@bdesign-react/Heading";
import { IconButton } from "@bdesign-react/IconButton";
import { Tabs } from "@bdesign-react/Tabs";
import { useState, type ReactNode } from "react";
import { getUi } from "@/lib/content/ui";
import { formatMessage } from "@/lib/i18n";
import { useCopyState } from "@/lib/use-copy";
import { useLocale } from "@/lib/use-locale";

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <rect
        x="5.5"
        y="5.5"
        width="7"
        height="8"
        rx="1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <path
        d="M3.5 8.5l3 3 6-6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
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
 * Shared copy state for the preview pill and the code header action. The
 * accessible name keeps the visible label ("Copy code" / "Copied" /
 * "Copy failed") as its prefix, and a status region announces the result.
 */
function useCopyAction(code: string, name: string) {
  const ui = getUi(useLocale());
  const { state, announcement, report } = useCopyState(2000);
  const copied = state === "copied";
  const failed = state === "failed";
  const idleLabel = formatMessage(ui.demo.copyCodeAria, { name });
  const ariaLabel = copied
    ? formatMessage(ui.copy.copiedAria, { context: idleLabel })
    : failed
      ? formatMessage(ui.copy.failedAria, { context: idleLabel })
      : idleLabel;
  const labels = { idle: ui.demo.copyCode, copied: ui.copy.copied, failed: ui.copy.copyFailed };

  async function handleCopy() {
    let ok = true;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      ok = false;
    }
    report(ok);
  }

  return { copied, failed, ariaLabel, labels, announcement, handleCopy };
}

/**
 * Preview actions are frame chrome, not a competing page action: copy and
 * reset both use the ghost role (transparent, content.primary ink) so they
 * stay quiet beside every demo; a filled or tonal button would tint each
 * example with accent color.
 */
function CopyCodePill({ code, name }: { code: string; name: string }) {
  const { copied, failed, ariaLabel, labels, announcement, handleCopy } = useCopyAction(code, name);
  return (
    <span className="inline-flex shrink-0 items-center">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleCopy}
        aria-label={ariaLabel}
        className="pointer-coarse:h-11"
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
        <span className="inline-grid">
          <span
            className={`col-start-1 row-start-1 text-center ${copied || failed ? "invisible" : ""}`}
          >
            {labels.idle}
          </span>
          <span className={`col-start-1 row-start-1 text-center ${copied ? "" : "invisible"}`}>
            {labels.copied}
          </span>
          <span className={`col-start-1 row-start-1 text-center ${failed ? "" : "invisible"}`}>
            {labels.failed}
          </span>
        </span>
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}

function CopyCodeIconButton({ code, name }: { code: string; name: string }) {
  const { copied, failed, ariaLabel, announcement, handleCopy } = useCopyAction(code, name);
  return (
    <span className="inline-flex shrink-0 items-center">
      <IconButton
        type="button"
        variant="ghost"
        size="sm"
        label={ariaLabel}
        onClick={handleCopy}
        className={copied ? "text-accent-text" : failed ? "text-error-base" : undefined}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </IconButton>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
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
  if (label) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onReset}
        aria-label={ariaLabel}
        className="pointer-coarse:h-11"
      >
        <ResetIcon />
        <span>{label}</span>
      </Button>
    );
  }
  return (
    <IconButton
      type="button"
      variant="ghost"
      size="sm"
      label={ariaLabel}
      title={ui.demo.reset}
      onClick={onReset}
      className="pointer-coarse:size-11"
    >
      <ResetIcon />
    </IconButton>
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
        <Tabs.List
          aria-label={formatMessage(ui.demo.tabsAria, { name })}
          className="gap-6 border-b-0"
        >
          <Tabs.Tab
            value="preview"
            className="border-b-0 px-0.5 py-1 hover:text-content-primary data-[active]:border-transparent data-[active]:text-content-primary"
          >
            {ui.demo.preview}
          </Tabs.Tab>
          <Tabs.Tab
            value="code"
            className="border-b-0 px-0.5 py-1 hover:text-content-primary data-[active]:border-transparent data-[active]:text-content-primary"
          >
            {ui.demo.code}
          </Tabs.Tab>
        </Tabs.List>

        <div className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
          <Tabs.Panel
            value="preview"
            keepMounted
            className="relative flex min-h-48 items-center justify-center px-6 pb-8 pt-16"
          >
            <div className="absolute right-3 top-3 flex items-center gap-2">
              <CopyCodePill code={code} name={name} />
              <ResetAction
                label={resetLabel}
                ariaLabel={resetAriaLabel ?? formatMessage(ui.demo.resetAria, { name })}
                onReset={() => setReplayKey((key) => key + 1)}
              />
            </div>
            <div key={replayKey} className="min-w-0">
              {children}
            </div>
          </Tabs.Panel>

          <Tabs.Panel value="code" keepMounted className="min-h-48 pt-0">
            <div className="flex h-11 items-center justify-between gap-3 border-b border-border-default pr-2 pl-4">
              <div className="flex min-w-0 items-center gap-2">
                <TypeScriptBadge />
                <span
                  title={file}
                  className="min-w-0 truncate font-mono text-code text-content-secondary"
                >
                  {file}
                </span>
              </div>
              <CopyCodeIconButton code={code} name={name} />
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
          </Tabs.Panel>
        </div>
      </Tabs>
    </section>
  );
}
