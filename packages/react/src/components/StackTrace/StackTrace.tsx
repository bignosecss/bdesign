"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { Trace } from "../Trace/Trace";

export type StackFrame = {
  /** Optional stable key; the frame index is used when omitted. */
  id?: string;
  /** Function or method name; use "<anonymous>" when unknown. */
  function: string;
  /** File path of the frame. */
  file: string;
  /** One-based line number. */
  line: number;
  /** Optional one-based column number. */
  column?: number;
};

export type StackTraceProps = {
  /** Accessible name of the stack trace group. Required. */
  label: string;
  /** Error headline shown in the error-colored Trace row. Required. */
  error: string;
  /** Stack frames in call order, top frame first. */
  frames: StackFrame[];
  /** Optional trailing row metadata; defaults to the frame count. */
  meta?: ReactNode;
  /** Optional trailing action rendered outside the disclosure trigger. */
  action?: ReactNode;
  /** Wrap the row in a disclosure trigger. Defaults to true. */
  collapsible?: boolean;
  /** Start expanded when uncontrolled. Defaults to true. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Called when the disclosure requests an expand or collapse. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes merged onto the wrapper. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * A collapsible error line and its ordered stack frames. It reuses Trace's
 * flat row, error tones and disclosure motion; each frame pairs a bare index
 * with function, file and line/column in monospace text.
 */
export function StackTrace({
  label,
  error,
  frames,
  meta,
  action,
  collapsible = true,
  defaultOpen = true,
  open,
  onOpenChange,
  className,
  ref,
}: StackTraceProps) {
  const metaText = meta ?? `${frames.length} ${frames.length === 1 ? "frame" : "frames"}`;

  return (
    <div
      ref={ref}
      data-stack-trace=""
      role="group"
      aria-label={label}
      className={cn("w-full min-w-0", className)}
    >
      <Trace
        title={error}
        status="error"
        meta={metaText}
        action={action}
        collapsible={collapsible}
        defaultOpen={defaultOpen}
        open={open}
        onOpenChange={onOpenChange}
      >
        <ol className="flex flex-col gap-1">
          {frames.map((frame, index) => (
            <li
              key={frame.id ?? `${frame.file}:${frame.line}:${frame.column ?? 0}:${index}`}
              data-stack-frame=""
              className="flex min-w-0 items-start gap-2 font-mono text-caption"
            >
              <span
                aria-hidden="true"
                className="w-4 shrink-0 text-right tabular-nums text-content-tertiary"
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 wrap-anywhere">
                <span className="text-content-primary">{frame.function}</span>
                <span className="text-content-secondary">
                  {" · "}
                  {frame.file}:{frame.line}
                  {frame.column !== undefined ? `:${frame.column}` : ""}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Trace>
    </div>
  );
}
