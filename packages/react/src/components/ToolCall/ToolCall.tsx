"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import type { ToolStatus } from "../../lib/chat-shared";
import { Trace } from "../Trace/Trace";

export type ToolCallProps = {
  /** One-line tool call label shown in the trigger row. Required. */
  title: string;
  /** Tool status used for the title shimmer, error tone and screen-reader suffix. Defaults to "queued". */
  status?: ToolStatus;
  /** Optional trailing metadata rendered at the end of the trigger row. */
  meta?: ReactNode;
  /** Optional inline summary rendered after a dot, e.g. a path or result count. */
  summary?: ReactNode;
  /** Optional semantic leading icon, e.g. a real tool or skill glyph. */
  icon?: ReactNode;
  /** Expandable evidence shown in the flat detail body. */
  children?: ReactNode;
  /** Start expanded when uncontrolled. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Called when the trigger requests an expand or collapse. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes merged onto the tool-call line. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * A single tool call that expands to its evidence on the shared flat Trace
 * line. Expansion changes layout immediately; only opacity and translate
 * animate, never height or grid rows.
 */
export function ToolCall({
  title,
  status = "queued",
  meta,
  summary,
  icon,
  children,
  defaultOpen,
  open,
  onOpenChange,
  className,
  ref,
}: ToolCallProps) {
  return (
    <Trace
      ref={ref}
      title={title}
      status={status}
      meta={meta}
      summary={summary}
      icon={icon}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      className={cn("w-full max-w-80", className)}
    >
      {children}
    </Trace>
  );
}
