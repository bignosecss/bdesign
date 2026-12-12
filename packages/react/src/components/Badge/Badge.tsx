"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export const badgeVariants = cva(
  "inline-flex items-center rounded-full font-sans font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral: "bg-surface-muted text-content-secondary",
        accent: "bg-accent-container text-accent-container-foreground",
        success: "bg-success-container text-success-container-foreground",
        warning: "bg-warning-container text-warning-container-foreground",
        info: "bg-info-container text-info-container-foreground",
        error: "bg-error-container text-error-container-foreground",
      },
      size: {
        sm: "h-5 px-2 text-label-sm",
        md: "h-6 px-2.5 text-label-sm",
      },
    },
    defaultVariants: { tone: "neutral", size: "sm" },
  },
);

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>;

/** A short, non-interactive status label. Not a button and not a filter — use `Chip` for those. */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone, size, className, ...props },
  ref,
) {
  return <span ref={ref} className={cn(badgeVariants({ tone, size }), className)} {...props} />;
});
