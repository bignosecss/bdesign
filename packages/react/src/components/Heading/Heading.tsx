"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ElementType } from "react";
import { cn } from "../../lib/cn";

const headingVariants = cva("font-sans text-content-primary text-balance", {
  variants: {
    size: {
      display: "text-display-lg",
      xl: "text-headline-xl",
      lg: "text-headline-lg",
      md: "text-headline-md",
      sm: "text-headline-sm",
    },
  },
  defaultVariants: { size: "md" },
});

export type HeadingProps = ComponentProps<"h2"> &
  VariantProps<typeof headingVariants> & {
    /** Heading level, which also selects the element (h1-h6). */
    level?: 1 | 2 | 3 | 4 | 5 | 6;
  };

/**
 * A heading. `level` is document structure; `size` is visual weight.
 * They are separate on purpose, so the outline can stay correct while the type scale changes.
 * Wrapped headings balance their lines by default; pass a `text-wrap` utility to override.
 */
export function Heading({ level = 2, size, className, ref, ...props }: HeadingProps) {
  const Component: ElementType = `h${level}`;
  return <Component ref={ref} className={cn(headingVariants({ size }), className)} {...props} />;
}

export { headingVariants };
