"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import type { ToolStatus } from "../../lib/chat-shared";
import { Trace } from "../Trace/Trace";

function SubagentIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <rect x="2.5" y="2.5" width="3" height="3" rx="1" />
      <rect x="10.5" y="6.5" width="3" height="3" rx="1" />
      <rect x="2.5" y="10.5" width="3" height="3" rx="1" />
      <path d="M5.5 4h1.25A3.25 3.25 0 0 1 10 7.25v.25M5.5 12h1.25A3.25 3.25 0 0 0 10 8.75V8.5" />
    </svg>
  );
}

export type SubagentProps = {
  /** Task title shown on the row. Required. */
  title: string;
  /** Status shown by the SR-only suffix and data-status. Defaults to "queued". */
  status?: ToolStatus;
  /** Optional trailing metadata, such as agent role or tool count. */
  meta?: ReactNode;
  /** Optional trailing action rendered outside the disclosure trigger. */
  action?: ReactNode;
  /** Optional child work or result shown aligned with the row title. */
  children?: ReactNode;
  /** Wrap the row in a disclosure trigger when children exist. Defaults to true. */
  collapsible?: boolean;
  /** Start expanded when uncontrolled. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Called when the trigger requests an expand or collapse. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes merged onto the subagent wrapper. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * One delegated subagent task as a flat Trace row with a semantic fork icon.
 * The row follows Trace's text-only row, running-title shimmer, trailing
 * meta/action and collapsible child work contract.
 */
export function Subagent({
  title,
  status = "queued",
  meta,
  action,
  children,
  collapsible = true,
  defaultOpen,
  open,
  onOpenChange,
  className,
  ref,
}: SubagentProps) {
  return (
    <div
      ref={ref}
      data-subagent=""
      data-status={status}
      className={cn("w-full min-w-0", className)}
    >
      <Trace
        title={title}
        status={status}
        meta={meta}
        action={action}
        icon={<SubagentIcon />}
        collapsible={collapsible}
        defaultOpen={defaultOpen}
        open={open}
        onOpenChange={onOpenChange}
      >
        {children}
      </Trace>
    </div>
  );
}
