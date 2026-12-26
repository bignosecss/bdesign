"use client";

import type { Ref } from "react";
import { cn } from "../../lib/cn";
import { TOOL_STATUS_LABEL, ToolStatusMark, type ToolStatus } from "../../lib/chat-shared";
import { Trace } from "../Trace/Trace";

export type PlanStep = {
  /** Stable step key. */
  id: string;
  /** Step label shown in the ordered list. */
  title: string;
  /** Optional supporting detail shown under the label. */
  description?: string;
  /** Step status shown by the status mark and screen-reader suffix. Defaults to "queued". */
  status?: ToolStatus;
};

export type PlanProps = {
  /** Accessible name of the ordered plan list. Required. */
  label: string;
  /** Visible heading shown in the trace row. Defaults to "Plan". */
  heading?: string;
  /** Ordered planning steps rendered from top to bottom. */
  items: PlanStep[];
  /** Localized progress summary shown in the heading row. Defaults to "{done} of {total} steps done". */
  summary?: string;
  /** Expand the plan on mount when uncontrolled. Defaults to true. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Called when the disclosure requests an expand or collapse. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes merged onto the trace root. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

function planStatus(items: PlanStep[]): ToolStatus {
  if (items.some((item) => item.status === "error")) return "error";
  if (items.some((item) => item.status === "running")) return "running";
  if (items.length > 0 && items.every((item) => item.status === "done")) return "done";
  return "queued";
}

/**
 * An ordered plan of work with bare per-step status marks and a progress
 * summary. It shares the flat Trace row with Reasoning and Terminal; steps
 * are planning items, not tool calls.
 */
export function Plan({
  label,
  heading = "Plan",
  items,
  summary,
  defaultOpen = true,
  open,
  onOpenChange,
  className,
  ref,
}: PlanProps) {
  const doneCount = items.filter((item) => item.status === "done").length;
  const summaryText = summary ?? `${doneCount} of ${items.length} steps done`;

  return (
    <Trace
      ref={ref}
      title={heading}
      status={planStatus(items)}
      meta={summaryText}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      className={cn("w-full", className)}
    >
      <ol aria-label={label} className="flex flex-col gap-2">
        {items.map((item) => {
          const itemStatus = item.status ?? "queued";
          return (
            <li
              key={item.id}
              data-plan-step=""
              data-status={itemStatus}
              className="flex min-w-0 items-start gap-2 motion-safe:animate-chat-row-in"
            >
              <ToolStatusMark status={itemStatus} />
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block text-body-sm",
                    itemStatus === "error" ? "text-error-base" : "text-content-primary",
                  )}
                >
                  {item.title}
                  <span className="sr-only"> — {TOOL_STATUS_LABEL[itemStatus]}</span>
                </span>
                {item.description ? (
                  <span className="mt-0.5 block text-caption text-content-secondary">
                    {item.description}
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
    </Trace>
  );
}
