"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

export const bubbleVariants = cva(
  "max-w-80 rounded-lg px-3 py-2 font-sans text-body-md leading-5 text-content-primary",
  {
    variants: {
      variant: {
        raised: "bg-surface-raised",
        outlined: "border border-border-default bg-surface-default",
      },
    },
    defaultVariants: { variant: "raised" },
  },
);

export type BubbleProps = ComponentProps<"div"> & VariantProps<typeof bubbleVariants>;

/**
 * The explicit message surface. A user turn composes this inside a `Message`
 * row; assistant answers stay bare Markdown and system notices stay plain text.
 */
export function Bubble({ variant, className, ref, ...props }: BubbleProps) {
  return <div ref={ref} className={cn(bubbleVariants({ variant }), className)} {...props} />;
}
