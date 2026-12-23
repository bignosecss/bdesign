"use client";

import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { TOOL_STATUS_LABEL, ToolStatusMark, type ToolStatus } from "../../lib/chat-shared";

export type ChatToolTimelineItem = {
  /** Stable item key. */
  id: string;
  /** Tool call label shown in the row. */
  title: string;
  /** Tool status shown by the status mark. Defaults to "queued". */
  status?: ToolStatus;
  /** Optional decorative leading icon. */
  icon?: ReactNode;
  /** Optional trailing metadata. */
  meta?: ReactNode;
};

export type ChatToolTimelineProps = {
  /** Accessible name for the ordered tool list. Required. */
  label: string;
  /** Optional live status heading shown above the rail. */
  heading?: ReactNode;
  /** Ordered tool calls rendered from top to bottom. */
  items: ChatToolTimelineItem[];
  /** Extra classes merged onto the timeline root. */
  className?: string;
};

/** An ordered tool-call rail. New rows use the row-in token; status marks crossfade. */
export function ChatToolTimeline({ label, heading, items, className }: ChatToolTimelineProps) {
  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      {heading ? (
        <p aria-live="polite" className="text-caption text-content-secondary tabular-nums">
          {heading}
        </p>
      ) : null}
      <div className="relative">
        <span aria-hidden="true" className="absolute inset-y-1 left-2 w-px bg-border-strong" />
        <ol role="list" aria-label={label} className="flex flex-col gap-2">
          {items.map((item) => (
            <li
              key={item.id}
              data-status={item.status ?? "queued"}
              className="relative flex items-center gap-2 pl-5 text-body-sm text-content-primary motion-safe:animate-chat-row-in"
            >
              <span className="absolute left-0 flex size-4 items-center justify-center rounded-full bg-surface-muted">
                <ToolStatusMark status={item.status ?? "queued"} />
              </span>
              {item.icon ? (
                <span
                  aria-hidden="true"
                  className="flex size-3 shrink-0 items-center justify-center text-content-secondary"
                >
                  {item.icon}
                </span>
              ) : null}
              <span className="min-w-0 flex-1 truncate">
                {item.title}
                <span className="sr-only"> — {TOOL_STATUS_LABEL[item.status ?? "queued"]}</span>
              </span>
              {item.meta ? (
                <span className="shrink-0 text-caption text-content-secondary">{item.meta}</span>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
