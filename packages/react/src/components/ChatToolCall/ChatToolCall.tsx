"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui-components/react/collapsible";
import { forwardRef, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { TOOL_STATUS_LABEL, ToolStatusMark, type ToolStatus } from "../../lib/chat-shared";
import { Card } from "../Card/Card";

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

export type ChatToolCallProps = {
  /** One-line tool call label shown in the trigger row. Required. */
  title: string;
  /** Tool status shown by the status mark and screen-reader suffix. Defaults to "queued". */
  status?: ToolStatus;
  /** Optional trailing metadata rendered at the end of the trigger row. */
  meta?: ReactNode;
  /** Optional decorative leading icon shown next to the status mark. */
  icon?: ReactNode;
  /** Expandable evidence shown in the panel. */
  children?: ReactNode;
  /** Start expanded when uncontrolled. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Called when the trigger requests an expand or collapse. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes merged onto the card. */
  className?: string;
};

/**
 * A one-line tool call that expands to its evidence. Expansion changes layout
 * immediately; only opacity and translate animate, never height or grid rows.
 */
export const ChatToolCall = forwardRef<HTMLDivElement, ChatToolCallProps>(function ChatToolCall(
  { title, status = "queued", meta, icon, children, defaultOpen, open, onOpenChange, className },
  ref,
) {
  return (
    <CollapsiblePrimitive.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange ? (next: boolean) => onOpenChange(next) : undefined}
    >
      <Card
        ref={ref}
        data-status={status}
        className={cn("w-full max-w-80 overflow-hidden", className)}
      >
        <CollapsiblePrimitive.Trigger
          className={cn(
            "group flex w-full items-center gap-2 p-3 text-left text-label-sm text-content-primary outline-none",
            "transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring",
          )}
        >
          <ToolStatusMark status={status} />
          {icon ? (
            <span
              aria-hidden="true"
              className="flex size-4 shrink-0 items-center justify-center text-content-secondary"
            >
              {icon}
            </span>
          ) : null}
          <span className="min-w-0 flex-1 truncate">
            {title}
            <span className="sr-only"> — {TOOL_STATUS_LABEL[status]}</span>
          </span>
          {meta ? (
            <span className="shrink-0 text-caption text-content-secondary">{meta}</span>
          ) : null}
          <ChevronIcon className="size-3 shrink-0 text-content-tertiary transition-[rotate] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none group-data-[panel-open]:rotate-180" />
        </CollapsiblePrimitive.Trigger>
        <CollapsiblePrimitive.Panel
          data-chat-tool-call-panel=""
          className={cn(
            "overflow-hidden border-t border-border-default",
            "transition-[opacity,translate] duration-[var(--motion-row-in-duration)] ease-[var(--motion-row-in-timing-function)] motion-reduce:transition-none",
            "data-[starting-style]:-translate-y-1 data-[starting-style]:opacity-0",
            "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[starting-style]:opacity-100",
          )}
        >
          <div className="p-3 text-body-sm text-content-secondary">{children}</div>
        </CollapsiblePrimitive.Panel>
      </Card>
    </CollapsiblePrimitive.Root>
  );
});
