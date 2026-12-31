"use client";

import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { TOOL_STATUS_LABEL, type ToolStatus } from "../../lib/chat-shared";

export type ToolTimelineItem = {
  /** Stable item key. */
  id: string;
  /** Tool call label shown in the row. */
  title: string;
  /** Tool status used for the title shimmer, error tone and screen-reader suffix. Defaults to "queued". */
  status?: ToolStatus;
  /** Optional semantic leading icon, e.g. a real tool or skill glyph. */
  icon?: ReactNode;
  /** Optional trailing metadata. */
  meta?: ReactNode;
};

export type ToolTimelineProps = {
  /** Accessible name for the ordered tool list. Required. */
  label: string;
  /** Optional live status caption shown above the list. */
  heading?: ReactNode;
  /** Ordered tool calls rendered from top to bottom. */
  items: ToolTimelineItem[];
  /** Extra classes merged onto the timeline root. */
  className?: string;
};

function titleTone(status: ToolStatus) {
  if (status === "running") {
    return "bds-chat-shimmer-text motion-safe:animate-chat-shimmer motion-reduce:animate-none";
  }
  if (status === "error") return "text-error-base";
  return status === "queued" ? "text-content-tertiary" : "text-content-secondary";
}

function iconTone(status: ToolStatus) {
  if (status === "error") return "text-error-base";
  return status === "running" ? "text-content-secondary" : "text-content-tertiary";
}

/**
 * A flat ordered tool log: text-only rows by default, with an optional
 * semantic tool icon. New rows use the row-in token, and the running row
 * carries the title shimmer. Completed rows stay quiet; errors take the error
 * tone; state words stay available to assistive technology.
 */
export function ToolTimeline({ label, heading, items, className }: ToolTimelineProps) {
  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}>
      {heading ? (
        <p aria-live="polite" className="text-body-sm text-content-secondary tabular-nums">
          {heading}
        </p>
      ) : null}
      <ol role="list" aria-label={label} className="flex flex-col gap-1">
        {items.map((item) => {
          const itemStatus = item.status ?? "queued";
          return (
            <li
              key={item.id}
              data-status={itemStatus}
              className="flex min-h-7 min-w-0 items-center gap-2 rounded-md py-1 text-body-md motion-safe:animate-chat-row-in"
            >
              {item.icon ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center",
                    iconTone(itemStatus),
                  )}
                >
                  {item.icon}
                </span>
              ) : null}
              <span className={cn("min-w-0 flex-1 truncate", titleTone(itemStatus))}>
                {item.title}
                <span className="sr-only"> — {TOOL_STATUS_LABEL[itemStatus]}</span>
              </span>
              {item.meta ? (
                <span className="shrink-0 whitespace-nowrap text-body-sm text-content-tertiary tabular-nums">
                  {item.meta}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
