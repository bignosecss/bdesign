"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { Trace } from "../Trace/Trace";

function Caret() {
  return (
    <span
      data-chat-caret=""
      aria-hidden="true"
      className="ml-1 inline-block h-4 w-2 bg-content-primary align-text-bottom motion-safe:animate-chat-caret motion-reduce:animate-none"
    />
  );
}

export type ReasoningStatus = "thinking" | "done" | "error";

export type ReasoningStep = {
  /** Stable step key. */
  id: string;
  /** Visible reasoning step text. */
  text: ReactNode;
};

export type ReasoningProps = {
  /** Visible heading describing the reasoning state, e.g. "Thinking" or "Thought for 4 seconds". Required. */
  title: string;
  /** Reasoning status: thinking shimmers the title; done and error stop it. Defaults to "thinking". */
  status?: ReasoningStatus;
  /** Optional one-line preview shown after the title, e.g. the first sentence or latest thought. */
  preview?: string;
  /** Ordered reasoning steps rendered in the collapsible panel. */
  steps?: ReasoningStep[];
  /** Free-form reasoning copy rendered when steps are omitted. */
  children?: ReactNode;
  /** Show the streaming caret at the end of the copy. Defaults to true while thinking. */
  streaming?: boolean;
  /** Start expanded when uncontrolled. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Called when the disclosure requests an expand or collapse. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes merged onto the trace root. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const TRACE_STATUS: Record<ReasoningStatus, "running" | "done" | "error"> = {
  thinking: "running",
  done: "done",
  error: "error",
};

/**
 * Collapsible reasoning copy shown while a model thinks. The compact row is
 * text-only: title, optional preview, and chevron; the body reveals ordered
 * steps or free-form text with a trailing caret while streaming.
 */
export function Reasoning({
  title,
  status = "thinking",
  preview,
  steps,
  children,
  streaming,
  defaultOpen,
  open,
  onOpenChange,
  className,
  ref,
}: ReasoningProps) {
  const showCaret = streaming ?? status === "thinking";
  const stepList = steps && steps.length > 0 ? steps : null;
  const hasBody =
    stepList !== null || (children !== undefined && children !== null && children !== false);

  const body = stepList ? (
    <ol role="list" className="flex list-none flex-col gap-2 p-0">
      {stepList.map((step, index) => (
        <li
          key={step.id}
          data-reasoning-step=""
          className="min-w-0 wrap-anywhere motion-safe:animate-chat-row-in"
        >
          {step.text}
          {showCaret && index === stepList.length - 1 ? <Caret /> : null}
        </li>
      ))}
    </ol>
  ) : (
    <div className="min-w-0 wrap-anywhere">
      {children}
      {showCaret ? <Caret /> : null}
    </div>
  );

  return (
    <Trace
      ref={ref}
      title={title}
      summary={preview}
      status={TRACE_STATUS[status]}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      className={cn("w-full", className)}
    >
      {hasBody ? body : null}
    </Trace>
  );
}
