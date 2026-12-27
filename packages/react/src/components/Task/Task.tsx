"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { TOOL_STATUS_LABEL, ToolStatusMark, type ToolStatus } from "../../lib/chat-shared";
import { Trace } from "../Trace/Trace";

export type TaskItem = {
  /** Stable item key. */
  id: string;
  /** Work item label shown in the list. */
  title: string;
  /** Item status shown by the bare status mark and screen-reader suffix. Defaults to "queued". */
  status?: ToolStatus;
  /** Optional file chip shown beside the label. */
  file?: string;
  /** Optional trailing metadata, such as duration or detail count. */
  meta?: ReactNode;
};

export type TaskProps = {
  /** Accessible name of the task list. Required. */
  label: string;
  /** Visible heading shown in the Trace row. Required. */
  heading: string;
  /** Checklist items rendered from top to bottom. */
  items: TaskItem[];
  /** Localized progress summary shown in the heading row. Defaults to "{done} of {total} tasks done". */
  summary?: string;
  /** Expand the checklist on mount when uncontrolled. Defaults to true. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Called when the disclosure requests an expand or collapse. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes merged onto the trace root. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

function taskStatus(items: TaskItem[]): ToolStatus {
  if (items.some((item) => item.status === "error")) return "error";
  if (items.some((item) => item.status === "running")) return "running";
  if (items.length > 0 && items.every((item) => item.status === "done")) return "done";
  return "queued";
}

/**
 * A collapsible checklist for concrete work items with optional file chips.
 * It shares Trace's flat row and loading states; unlike Plan (ordered planning
 * steps), Task tracks concrete task items and the files they touch.
 */
export function Task({
  label,
  heading,
  items,
  summary,
  defaultOpen = true,
  open,
  onOpenChange,
  className,
  ref,
}: TaskProps) {
  const doneCount = items.filter((item) => item.status === "done").length;
  const summaryText = summary ?? `${doneCount} of ${items.length} tasks done`;

  return (
    <Trace
      ref={ref}
      title={heading}
      status={taskStatus(items)}
      meta={summaryText}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      className={cn("w-full", className)}
    >
      <ul aria-label={label} className="flex flex-col gap-2">
        {items.map((item) => {
          const itemStatus = item.status ?? "queued";
          return (
            <li
              key={item.id}
              data-task-item=""
              data-status={itemStatus}
              className="flex min-w-0 items-start gap-2 motion-safe:animate-chat-row-in"
            >
              <ToolStatusMark status={itemStatus} />
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                <span
                  className={cn(
                    "min-w-0 text-body-sm wrap-anywhere",
                    itemStatus === "error" ? "text-error-base" : "text-content-primary",
                  )}
                >
                  {item.title}
                  <span className="sr-only"> — {TOOL_STATUS_LABEL[itemStatus]}</span>
                </span>
                {item.file ? (
                  <span
                    data-task-file=""
                    className="max-w-full truncate rounded-sm bg-surface-muted px-1.5 py-0.5 font-mono text-caption text-content-secondary"
                  >
                    {item.file}
                  </span>
                ) : null}
                {item.meta ? (
                  <span className="ml-auto shrink-0 whitespace-nowrap text-caption text-content-tertiary">
                    {item.meta}
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ul>
    </Trace>
  );
}
