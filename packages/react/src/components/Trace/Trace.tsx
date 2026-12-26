"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import type { ReactNode, Ref } from "react";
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

export type TraceProps = {
  /** Visible step heading. Required. */
  title: string;
  /** Step status shown by the status mark and screen-reader suffix. Defaults to "queued". */
  status?: ToolStatus;
  /** Optional trailing metadata rendered at the end of the heading row. */
  meta?: ReactNode;
  /** Optional decorative leading icon shown next to the status mark. */
  icon?: ReactNode;
  /** Optional trailing action rendered as a sibling of the disclosure trigger. */
  action?: ReactNode;
  /** Detail revealed below the heading; omit for a heading-only step. */
  children?: ReactNode;
  /** Wrap the heading in a disclosure button when children exist. Defaults to true. */
  collapsible?: boolean;
  /** Start expanded when uncontrolled. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Called when the trigger requests an expand or collapse. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes merged onto the card shell. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const TRIGGER_CLASSES =
  "group flex min-w-0 flex-1 items-center gap-2 p-3 text-left text-label-sm text-content-primary outline-none transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring";

const PANEL_CLASSES = cn(
  "overflow-hidden border-t border-border-default",
  "transition-[opacity,translate] duration-[var(--motion-row-in-duration)] ease-[var(--motion-row-in-timing-function)] motion-reduce:transition-none",
  "data-[starting-style]:-translate-y-1 data-[starting-style]:opacity-0",
  "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[starting-style]:opacity-100",
);

/**
 * Shared Agent step shell: one card with a status mark, heading, optional meta
 * and action, and an optional collapsible detail body. Expansion changes
 * layout immediately; only opacity and translate animate, never height.
 */
export function Trace({
  title,
  status = "queued",
  meta,
  icon,
  action,
  children,
  collapsible = true,
  defaultOpen,
  open,
  onOpenChange,
  className,
  ref,
}: TraceProps) {
  const hasBody = children !== undefined && children !== null && children !== false;
  const expandable = collapsible && hasBody;

  const headingContent = (
    <>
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
      {meta ? <span className="shrink-0 text-caption text-content-secondary">{meta}</span> : null}
    </>
  );

  const actionNode = action ? <span className="shrink-0 pr-2">{action}</span> : null;

  const cardProps = {
    ref,
    "data-trace": "",
    "data-status": status,
    className: cn("w-full overflow-hidden", className),
  } as const;

  if (expandable) {
    return (
      <CollapsiblePrimitive.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange ? (next: boolean) => onOpenChange(next) : undefined}
      >
        <Card {...cardProps}>
          <div className="flex items-center">
            <CollapsiblePrimitive.Trigger className={TRIGGER_CLASSES}>
              {headingContent}
              <ChevronIcon className="size-3 shrink-0 text-content-tertiary transition-[rotate] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] group-data-[panel-open]:rotate-180 motion-reduce:transition-none" />
            </CollapsiblePrimitive.Trigger>
            {actionNode}
          </div>
          <CollapsiblePrimitive.Panel data-trace-panel="" className={PANEL_CLASSES}>
            <div className="p-3 text-body-sm text-content-secondary">{children}</div>
          </CollapsiblePrimitive.Panel>
        </Card>
      </CollapsiblePrimitive.Root>
    );
  }

  return (
    <Card {...cardProps}>
      <div className="flex items-center">
        <div className="flex min-w-0 flex-1 items-center gap-2 p-3 text-label-sm text-content-primary">
          {headingContent}
        </div>
        {actionNode}
      </div>
      {hasBody ? (
        <div className="border-t border-border-default p-3 text-body-sm text-content-secondary">
          {children}
        </div>
      ) : null}
    </Card>
  );
}
