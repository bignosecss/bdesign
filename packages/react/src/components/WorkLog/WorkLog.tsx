"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";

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

export type WorkLogStatus = "running" | "done" | "error" | "stopped";

export type WorkLogProps = {
  /** Visible summary for the work, e.g. "Completed in 3s" or "Running pnpm test". Required. */
  title: string;
  /** Work state; error and stopped lock the body open. Defaults to "done". */
  status?: WorkLogStatus;
  /** Optional right-aligned summary such as elapsed time or step/tool counts. */
  meta?: ReactNode;
  /** Collapse automatically when running becomes done unless the user toggled it or focus is inside. Defaults to true. */
  autoCollapse?: boolean;
  /** Start expanded when uncontrolled. Defaults to true unless status is "done". */
  defaultOpen?: boolean;
  /** Controlled expanded state. Ignored while status is "error" or "stopped". */
  open?: boolean;
  /** Called when the disclosure requests an expand or collapse. */
  onOpenChange?: (open: boolean) => void;
  /** Localized, non-ticking status phrase announced to assistive technology; omit to stay silent. */
  announcement?: string;
  /** Flat work rows revealed when expanded. */
  children?: ReactNode;
  /** Extra classes merged onto the root. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const HEADER_CLASSES =
  "flex min-h-7 w-full min-w-0 items-center gap-2 rounded-md py-1 text-left outline-none transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";

const TRIGGER_CLASSES = cn(
  HEADER_CLASSES,
  "group cursor-pointer text-content-secondary hover:text-content-primary focus-visible:text-content-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring",
);

const PANEL_CLASSES = cn(
  "overflow-hidden",
  "transition-[opacity,translate] duration-[var(--motion-row-in-duration)] ease-[var(--motion-row-in-timing-function)] motion-reduce:transition-none",
  "data-[starting-style]:-translate-y-1 data-[starting-style]:opacity-0",
  "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[starting-style]:opacity-100",
);

const BODY_CLASSES = "flex flex-col gap-1 pb-1 pl-4 pr-2 pt-2";

function titleTone(status: WorkLogStatus) {
  if (status === "running") {
    return "bds-chat-shimmer-text motion-safe:animate-chat-shimmer motion-reduce:animate-none";
  }
  if (status === "error") return "text-error-base";
  return undefined;
}

/**
 * A turn-level work summary: one quiet header over flat reasoning and tool
 * rows. Running opens by default and settles into the collapsed summary when
 * it becomes done; error and stopped keep their body open and static. Headers
 * are text-only — state comes from the title, color, shimmer and chevron, not
 * a leading icon.
 */
export function WorkLog({
  title,
  status = "done",
  meta,
  autoCollapse = true,
  defaultOpen,
  open,
  onOpenChange,
  announcement,
  children,
  className,
  ref,
}: WorkLogProps) {
  const controlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(() => defaultOpen ?? status !== "done");
  const previousStatusRef = useRef(status);
  const manualRef = useRef(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const hasBody = children !== undefined && children !== null && children !== false;
  const forcedOpen = status === "error" || status === "stopped";
  const expanded = forcedOpen || (controlled ? open : internalOpen);
  const expandable = hasBody && !forcedOpen;

  useEffect(() => {
    const previous = previousStatusRef.current;
    previousStatusRef.current = status;
    if (controlled) return;
    if (status === "error" || status === "stopped") {
      manualRef.current = false;
      setInternalOpen(true);
      return;
    }
    if (status === "running") {
      if (previous !== "running") {
        manualRef.current = false;
        setInternalOpen(true);
      }
      return;
    }
    if (status === "done" && previous === "running" && autoCollapse && !manualRef.current) {
      const body = bodyRef.current;
      if (body && body.contains(document.activeElement)) return;
      setInternalOpen(false);
    }
  }, [status, autoCollapse, controlled]);

  const handleOpenChange = (next: boolean) => {
    if (controlled) {
      onOpenChange?.(next);
      return;
    }
    manualRef.current = true;
    setInternalOpen(next);
    onOpenChange?.(next);
  };

  const heading = (
    <>
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-body-md",
          titleTone(status),
          !forcedOpen && "group-data-[panel-open]:text-content-primary",
        )}
      >
        {title}
      </span>
      {meta ? (
        <span className="shrink-0 whitespace-nowrap text-body-sm text-content-tertiary tabular-nums">
          {meta}
        </span>
      ) : null}
      {expandable ? (
        <ChevronIcon className="size-3 shrink-0 text-content-tertiary transition-[rotate] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] group-data-[panel-open]:rotate-180 motion-reduce:transition-none" />
      ) : null}
    </>
  );

  const rootProps = {
    ref,
    "data-worklog": "",
    "data-status": status,
    "data-open": expanded ? "true" : undefined,
    className: cn("w-full min-w-0", className),
  } as const;

  if (expandable) {
    return (
      <CollapsiblePrimitive.Root
        open={expanded}
        onOpenChange={(next: boolean) => handleOpenChange(next)}
      >
        <div {...rootProps}>
          {announcement ? (
            <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {announcement}
            </span>
          ) : null}
          <CollapsiblePrimitive.Trigger className={TRIGGER_CLASSES}>
            {heading}
          </CollapsiblePrimitive.Trigger>
          <CollapsiblePrimitive.Panel data-worklog-panel="" className={PANEL_CLASSES}>
            <div ref={bodyRef} className={BODY_CLASSES}>
              {children}
            </div>
          </CollapsiblePrimitive.Panel>
        </div>
      </CollapsiblePrimitive.Root>
    );
  }

  return (
    <div {...rootProps}>
      {announcement ? (
        <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </span>
      ) : null}
      <div className={cn(HEADER_CLASSES, "group text-content-secondary")}>{heading}</div>
      {hasBody ? (
        <div data-worklog-panel="">
          <div ref={bodyRef} className={BODY_CLASSES}>
            {children}
          </div>
        </div>
      ) : null}
    </div>
  );
}
