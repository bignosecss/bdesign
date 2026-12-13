"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

const SKELETON_VARIANTS = {
  text: "h-2 rounded-full",
  block: "h-16 rounded-md",
  circle: "size-10 rounded-full",
} as const;

export type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  /** Shape role. `text` is a line, `block` a surface, `circle` an avatar. */
  variant?: keyof typeof SKELETON_VARIANTS;
};

/**
 * A decorative placeholder for a structure whose shape is already known.
 * It is always `aria-hidden`; announce the loading state with `ChatStatus` or
 * another status word. Under reduced motion it becomes a static muted block.
 */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { variant = "text", className, ...props },
  ref,
) {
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
});
