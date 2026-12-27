"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";

export type DiffLine = {
  /** Whether the line is unchanged context, added or removed. */
  type: "context" | "added" | "removed";
  /** Old file line number; omitted on added lines. */
  oldLine?: number;
  /** New file line number; omitted on removed lines. */
  newLine?: number;
  /** Source line content without the diff prefix. */
  content: string;
};

export type DiffLabels = {
  /** Assistive prefix for added lines. Defaults to "Added". */
  added?: string;
  /** Assistive prefix for removed lines. Defaults to "Removed". */
  removed?: string;
};

export type DiffProps = {
  /** Accessible name of the diff surface. Required. */
  label: string;
  /** Visible file path in the header; the header is omitted when path and meta are absent. */
  path?: string;
  /** Optional trailing header metadata, such as "+3 −1". */
  meta?: ReactNode;
  /** Ordered diff lines. */
  lines: DiffLine[];
  /** Localized assistive prefixes for added and removed lines. */
  labels?: DiffLabels;
  /** Extra classes merged onto the surface. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

function lineTone(type: DiffLine["type"]) {
  if (type === "added") return "bg-success-container text-success-container-foreground";
  if (type === "removed") return "bg-error-container text-error-container-foreground";
  return "text-content-primary";
}

function linePrefix(type: DiffLine["type"]) {
  if (type === "added") return "+";
  if (type === "removed") return "-";
  return " ";
}

/**
 * A read-only unified diff surface: optional path header, old/new line number
 * gutters, an aria-hidden +/- marker and the line content. Added and removed
 * lines tint with the semantic success and error containers; reduced motion
 * needs no handling because nothing animates.
 */
export function Diff({ label, path, meta, lines, labels, className, ref }: DiffProps) {
  const addedLabel = labels?.added ?? "Added";
  const removedLabel = labels?.removed ?? "Removed";

  return (
    <div
      ref={ref}
      data-diff=""
      role="group"
      aria-label={label}
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border border-border-default bg-surface-raised",
        className,
      )}
    >
      {path || meta ? (
        <div className="flex min-h-10 items-center justify-between gap-2 border-b border-border-default px-4 py-1.5">
          {path ? (
            <span
              data-diff-path=""
              className="min-w-0 truncate font-mono text-label-sm text-content-secondary"
            >
              {path}
            </span>
          ) : (
            <span className="min-w-0" />
          )}
          {meta ? (
            <span className="shrink-0 font-mono text-caption tabular-nums text-content-tertiary">
              {meta}
            </span>
          ) : null}
        </div>
      ) : null}
      <div className="overflow-x-auto py-1">
        {lines.map((line, index) => {
          const assistive =
            line.type === "added" ? addedLabel : line.type === "removed" ? removedLabel : null;
          return (
            <div
              key={`${line.type}-${line.oldLine ?? ""}-${line.newLine ?? ""}-${index}`}
              data-diff-line={line.type}
              className={cn(
                "grid min-w-max grid-cols-[2.25rem_2.25rem_1rem_minmax(0,1fr)] items-start px-3 font-mono text-code",
                lineTone(line.type),
              )}
            >
              <span
                aria-hidden="true"
                className="select-none pr-2 text-right text-caption tabular-nums opacity-70"
              >
                {line.oldLine ?? ""}
              </span>
              <span
                aria-hidden="true"
                className="select-none pr-2 text-right text-caption tabular-nums opacity-70"
              >
                {line.newLine ?? ""}
              </span>
              <span aria-hidden="true" className="select-none">
                {linePrefix(line.type)}
              </span>
              <span className="whitespace-pre">
                {assistive ? <span className="sr-only">{assistive}: </span> : null}
                {line.content || " "}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
