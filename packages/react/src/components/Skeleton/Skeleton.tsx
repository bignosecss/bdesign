"use client";

import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

const SKELETON_VARIANTS = {
  text: "h-2 rounded-full",
  block: "h-16 rounded-md",
  circle: "size-10 rounded-full",
} as const;

export type SkeletonProps = ComponentProps<"div"> & {
  /** Shape role. `text` is a line, `block` a surface, `circle` an avatar. */
  variant?: keyof typeof SKELETON_VARIANTS;
};

/**
 * A decorative placeholder for a structure whose shape is already known.
 * It is always `aria-hidden`; announce the loading state with `StatusIndicator` or
 * another status word. Under reduced motion it becomes a static muted block.
 */
export function Skeleton({ variant = "text", className, ref, ...props }: SkeletonProps) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-variant={variant}
      className={cn(
        "bds-chat-skeleton-surface w-full motion-safe:animate-chat-skeleton motion-reduce:animate-none motion-reduce:bg-none",
        SKELETON_VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
