"use client";

import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

export type ComposerLaneProps = ComponentProps<"div"> & {
  /** Reserve the transcript's left rail gutter on fine pointers. */
  rail?: boolean;
  /** Reserve the matching right gutter on fine pointers. */
  railEnd?: boolean;
};

/**
 * Overlay composer lane: stays transparent above the composer shell so
 * transcript content passes beneath the shell's own border, and paints only the
 * strip below the shell. The lane itself ignores pointer events; PromptInput's
 * shell (or another composer surface) restores them for the control area.
 */
export function ComposerLane({
  rail = false,
  railEnd = false,
  className,
  children,
  ...props
}: ComposerLaneProps) {
  return (
    <div
      data-composer-lane=""
      data-part="composer-lane-surface"
      data-rail={rail ? "true" : undefined}
      data-rail-end={railEnd ? "true" : undefined}
      className={cn("bds-composer-lane", className)}
      {...props}
    >
      {children}
    </div>
  );
}
