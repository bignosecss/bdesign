"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { cn } from "../../lib/cn";
import { TOOL_STATUS_LABEL, type ToolStatus } from "../../lib/chat-shared";
import { Trace } from "../Trace/Trace";

export type TerminalLabels = {
  /** Visible copy label at rest. Defaults to "Copy command". */
  copy?: string;
  /** Visible label and announcement after a successful copy. Defaults to "Copied". */
  copied?: string;
  /** Visible label and announcement after a failed copy. Defaults to "Copy failed". */
  failed?: string;
  /** Accessible name of the copy button at rest. Defaults to the copy label. */
  ariaLabel?: string;
  /** Visible command prompt prefix. Defaults to "$". */
  prompt?: string;
  /** Optional localized state words overriding Queued / Running / Done / Error. */
  status?: Partial<Record<ToolStatus, string>>;
};

export type TerminalProps = {
  /** Accessible name of the terminal group. Required. */
  label: string;
  /** Shell command shown after the prompt. Required. */
  command: string;
  /** Output text printed under the command; newlines are preserved. */
  output?: string;
  /** Command state shown by the status mark and state word. Defaults to "running". */
  status?: ToolStatus;
  /** Show the streaming caret under the output. Defaults to false. */
  streaming?: boolean;
  /** Visible heading of the trace shell. Defaults to "Terminal". */
  title?: string;
  /** Localized copy feedback, prompt prefix and state words. */
  labels?: TerminalLabels;
  /** Extra classes merged onto the trace shell. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const COPY_RESET_MS = 2000;

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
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
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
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

function Caret() {
  return (
    <span
      data-chat-caret=""
      aria-hidden="true"
      className="inline-block h-4 w-2 bg-content-primary align-text-bottom motion-safe:animate-chat-caret motion-reduce:animate-none"
    />
  );
}

/**
 * A shell command with streamed monospace output, a status word, and copy
 * feedback. It shares the Trace shell and CodeBlock's clipboard contract: the
 * copy button copies the command, keeps its width while showing Copied or Copy
 * failed, stays clickable after a failure, and announces through role=status.
 */
export function Terminal({
  label,
  command,
  output,
  status = "running",
  streaming = false,
  title = "Terminal",
  labels,
  className,
  ref,
}: TerminalProps) {
  const copyText = labels?.copy ?? "Copy command";
  const copiedText = labels?.copied ?? "Copied";
  const failedText = labels?.failed ?? "Copy failed";
  const ariaText = labels?.ariaLabel ?? copyText;
  const prompt = labels?.prompt ?? "$";
  const statusText = labels?.status?.[status] ?? TOOL_STATUS_LABEL[status];
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const displayCommand = command.endsWith("\n") ? command.slice(0, -1) : command;

  const report = (ok: boolean) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setState(ok ? "copied" : "failed");
    timerRef.current = setTimeout(() => setState("idle"), COPY_RESET_MS);
  };

  const copy = async () => {
    let ok = true;
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard) {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(displayCommand);
    } catch {
      ok = false;
    }
    report(ok);
  };

  const copied = state === "copied";
  const failed = state === "failed";
  const visibleLabel = copied ? copiedText : failed ? failedText : copyText;
  const ariaLabel = copied ? copiedText : failed ? failedText : ariaText;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      data-terminal=""
      data-status={status}
      className={cn("w-full", className)}
    >
      <Trace
        title={title}
        status={status}
        meta={statusText}
        collapsible={false}
        action={
          <span className="inline-flex shrink-0 items-center">
            <button
              type="button"
              onClick={copy}
              aria-label={ariaLabel}
              className={cn(
                "inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-full px-2 text-label-sm whitespace-nowrap",
                "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                copied
                  ? "text-accent-text"
                  : failed
                    ? "text-error-base"
                    : "text-content-secondary hover:bg-surface-raised-high hover:text-content-primary",
              )}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
              <span className="grid justify-items-center">
                <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                  {copyText}
                </span>
                <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                  {copiedText}
                </span>
                <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                  {failedText}
                </span>
                <span className="col-start-1 row-start-1">{visibleLabel}</span>
              </span>
            </button>
            <span role="status" aria-live="polite" className="sr-only">
              {copied ? copiedText : failed ? failedText : ""}
            </span>
          </span>
        }
      >
        <div className="flex min-w-0 flex-col gap-2 rounded-md bg-surface-raised p-3 font-mono text-code text-content-primary">
          <p className="flex min-w-0 items-start gap-2">
            <span aria-hidden="true" className="shrink-0 select-none text-content-secondary">
              {prompt}
            </span>
            <span className="min-w-0 wrap-anywhere">{displayCommand}</span>
          </p>
          {output ? (
            <pre className="min-w-0 overflow-x-auto font-mono text-code leading-[1.5] whitespace-pre-wrap text-content-secondary wrap-anywhere">
              {output}
            </pre>
          ) : null}
          {streaming ? <Caret /> : null}
        </div>
      </Trace>
    </div>
  );
}
