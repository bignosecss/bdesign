"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ElementType, type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

const headingVariants = cva("font-sans font-bold text-content-primary", {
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

export type HeadingProps = HTMLAttributes<HTMLHeadingElement> &
  VariantProps<typeof headingVariants> & {
    /** Heading level, which also selects the element (h1-h6). */
    level?: 1 | 2 | 3 | 4 | 5 | 6;
  };

/**
 * A heading. `level` is document structure; `size` is visual weight.
 * They are separate on purpose, so the outline can stay correct while the type scale changes.
 */
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(
  { level = 2, size, className, ...props },
  ref,
) {
  const Component: ElementType = `h${level}`;
  return <Component ref={ref} className={cn(headingVariants({ size }), className)} {...props} />;
});

export { headingVariants };
