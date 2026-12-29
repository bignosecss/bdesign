import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Overlay composer lane shared by the landing showcase and every scripted AI
 * Pattern stage. The lane stays transparent above the composer shell so
 * transcript text runs directly under the shell's own border; only the strip
 * below the shell is opaque so text cannot leak below the lane. `rail` reserves
 * the MessageRail gutter on fine pointers; `railEnd` mirrors that gutter when
 * the transcript keeps symmetric insets.
 */
export function ComposerLane({
  rail = false,
  railEnd = false,
  className,
  children,
}: {
  rail?: boolean;
  railEnd?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-composer-lane=""
      data-rail={rail ? "true" : undefined}
      data-rail-end={railEnd ? "true" : undefined}
      className={cn("bd-composer-lane", className)}
    >
      {children}
    </div>
  );
}
