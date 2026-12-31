"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button/Button";

export type CheckpointState = "saved" | "restored";

export type CheckpointProps = {
  /** Visible checkpoint title, e.g. "Checkpoint before editing files". Required. */
  title: string;
  /** Optional trailing metadata, such as file count or time. */
  meta?: ReactNode;
  /** Whether the checkpoint is saved or has been restored. Defaults to "saved". */
  state?: CheckpointState;
  /** Called when the Restore action is pressed. The action is hidden without it. */
  onRestore?: () => void;
  /** Visible Restore button label. Defaults to "Restore". */
  restoreLabel?: string;
  /** Visible word shown after the checkpoint has been restored. Defaults to "Restored". */
  restoredLabel?: string;
  /** Disable the Restore action while a restore is already in flight. */
  disabled?: boolean;
  /** Extra classes merged onto the row. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

function CheckpointIcon() {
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
      <path d="M3.5 2.5v11" />
      <path d="M3.5 3.5h7.2l-1.35 2.25L10.7 8H3.5" />
    </svg>
  );
}

/**
 * A flat saved conversation checkpoint with an optional restore action. The
 * row never turns into a disclosure or a card: an icon, title, metadata and
 * either the Restore Button or the restored word share Trace's compact row.
 */
export function Checkpoint({
  title,
  meta,
  state = "saved",
  onRestore,
  restoreLabel = "Restore",
  restoredLabel = "Restored",
  disabled = false,
  className,
  ref,
}: CheckpointProps) {
  const restored = state === "restored";
  return (
    <div
      ref={ref}
      data-checkpoint=""
      data-state={state}
      className={cn("flex min-h-7 min-w-0 items-center gap-2 rounded-md py-1", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-4 shrink-0 items-center justify-center",
          restored ? "text-content-secondary" : "text-content-tertiary",
        )}
      >
        <CheckpointIcon />
      </span>
      <span className="min-w-0 flex-1 truncate text-label-sm text-content-secondary">{title}</span>
      {meta ? (
        <span className="shrink-0 whitespace-nowrap text-caption text-content-secondary">
          {meta}
        </span>
      ) : null}
      {restored ? (
        <span className="shrink-0 text-caption text-content-secondary">{restoredLabel}</span>
      ) : onRestore ? (
        <Button
          type="button"
          variant="text"
          size="xs"
          disabled={disabled}
          onClick={onRestore}
          className="shrink-0"
        >
          {restoreLabel}
        </Button>
      ) : null}
    </div>
  );
}
