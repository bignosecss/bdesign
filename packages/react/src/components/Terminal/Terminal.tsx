"use client";

import { type Ref } from "react";
import { cn } from "../../lib/cn";
import { TOOL_STATUS_LABEL, type ToolStatus } from "../../lib/chat-shared";
import { CopyButton } from "../../lib/copy-button";
import { Trace } from "../Trace/Trace";

export type TerminalLabels = {
  /** Copy label used for the tooltip and accessible name. Defaults to "Copy command". */
  copy?: string;
  /** Tooltip and announcement after a successful copy. Defaults to "Copied". */
  copied?: string;
  /** Tooltip and announcement after a failed copy. Defaults to "Copy failed". */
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
 * copy button copies the command, keeps its label and width while the glyph and
 * ink report Copied or Copy failed, stays clickable after a failure, and
 * announces through role=status.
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
  const displayCommand = command.endsWith("\n") ? command.slice(0, -1) : command;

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
          <CopyButton
            iconOnly
            text={displayCommand}
            labels={{ copy: copyText, copied: copiedText, failed: failedText, ariaLabel: ariaText }}
          />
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
            <pre className="min-w-0 overflow-x-auto font-mono text-code whitespace-pre-wrap text-content-secondary wrap-anywhere">
              {output}
            </pre>
          ) : null}
          {streaming ? <Caret /> : null}
        </div>
      </Trace>
    </div>
  );
}
