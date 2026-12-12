"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export const dotVariants = cva("inline-block shrink-0 rounded-full", {
  variants: {
    tone: {
      neutral: "bg-content-tertiary",
      accent: "bg-accent-base",
      success: "bg-success-base",
      warning: "bg-warning-base",
      info: "bg-info-base",
      error: "bg-error-base",
    },
    size: {
      sm: "size-1.5",
      md: "size-2",
    },
  },
  defaultVariants: { tone: "neutral", size: "md" },
});

export type DotProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof dotVariants> & {
    /** When provided, the dot becomes an image with this accessible name. */
    label?: string;
  };

/** A tiny status indicator. Decorative unless `label` is provided. */
export const Dot = forwardRef<HTMLSpanElement, DotProps>(function Dot(
  { tone, size, label, className, ...props },
  ref,
) {
  if (label) {
    return (
      <span
        ref={ref}
        role="img"
        aria-label={label}
        className={cn(dotVariants({ tone, size }), className)}
        {...props}
      />
    );
  }
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(dotVariants({ tone, size }), className)}
      {...props}
    />
  );
});
