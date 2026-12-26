"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import type { ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { TOOL_STATUS_LABEL, ToolStatusMark, type ToolStatus } from "../../lib/chat-shared";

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
  /** Optional decorative leading icon; replaces the default status mark when provided. */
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
  /** Extra classes merged onto the flat trace root. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const ROW_CLASSES = "flex min-h-7 min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1";

const TRIGGER_CLASSES = cn(
  ROW_CLASSES,
  "group text-left outline-none transition-colors hover:bg-surface-muted",
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring",
);

const PANEL_CLASSES = cn(
  "overflow-hidden",
  "transition-[opacity,translate] duration-[var(--motion-row-in-duration)] ease-[var(--motion-row-in-timing-function)] motion-reduce:transition-none",
  "data-[starting-style]:-translate-y-1 data-[starting-style]:opacity-0",
  "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[starting-style]:opacity-100",
);

const BODY_CLASSES =
  "ml-6 border-l border-border-default py-1 pl-3 pr-2 text-body-sm text-content-secondary";

function titleTone(status: ToolStatus) {
  if (status === "running") {
    return "bds-chat-shimmer-text motion-safe:animate-chat-shimmer motion-reduce:animate-none";
  }
  return status === "error" ? "text-error-base" : "text-content-secondary";
}

function iconTone(status: ToolStatus) {
  if (status === "error") return "text-error-base";
  return status === "running" ? "text-content-secondary" : "text-content-tertiary";
}

/**
 * Shared Agent step line: a bare status mark or leading icon, heading, optional
 * meta and action, and an optional collapsible body indented under a left
 * hairline. Expansion changes layout immediately; only opacity and translate
 * animate, never height.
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
      {icon ? (
        <span
          aria-hidden="true"
          className={cn("flex size-4 shrink-0 items-center justify-center", iconTone(status))}
        >
          {icon}
        </span>
      ) : (
        <ToolStatusMark status={status} />
      )}
      <span className={cn("min-w-0 flex-1 truncate text-label-sm", titleTone(status))}>
        {title}
        <span className="sr-only"> — {TOOL_STATUS_LABEL[status]}</span>
      </span>
      {meta ? (
        <span className="shrink-0 whitespace-nowrap text-caption text-content-secondary">
          {meta}
        </span>
      ) : null}
    </>
  );

  const actionNode = action ? <span className="shrink-0 pr-1">{action}</span> : null;

  const rootProps = {
    ref,
    "data-trace": "",
    "data-status": status,
    className: cn("w-full min-w-0", className),
  } as const;

  if (expandable) {
    return (
      <CollapsiblePrimitive.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange ? (next: boolean) => onOpenChange(next) : undefined}
      >
        <div {...rootProps}>
          <div className="flex min-w-0 items-center">
            <CollapsiblePrimitive.Trigger className={TRIGGER_CLASSES}>
              {headingContent}
              <ChevronIcon className="size-3 shrink-0 text-content-tertiary transition-[rotate] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] group-data-[panel-open]:rotate-180 motion-reduce:transition-none" />
            </CollapsiblePrimitive.Trigger>
            {actionNode}
          </div>
          <CollapsiblePrimitive.Panel data-trace-panel="" className={PANEL_CLASSES}>
            <div className={BODY_CLASSES}>{children}</div>
          </CollapsiblePrimitive.Panel>
        </div>
      </CollapsiblePrimitive.Root>
    );
  }

  return (
    <div {...rootProps}>
      <div className="flex min-w-0 items-center">
        <div className={ROW_CLASSES}>{headingContent}</div>
        {actionNode}
      </div>
      {hasBody ? <div className={BODY_CLASSES}>{children}</div> : null}
    </div>
  );
}
