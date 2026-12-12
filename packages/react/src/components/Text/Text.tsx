"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ElementType, type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

const textVariants = cva("font-sans", {
  variants: {
    size: {
      "body-lg": "text-body-lg",
      "body-md": "text-body-md",
      "body-sm": "text-body-sm",
      "label-md": "text-label-md",
      "label-sm": "text-label-sm",
      caption: "text-caption",
    },
    tone: {
      primary: "text-content-primary",
      secondary: "text-content-secondary",
      tertiary: "text-content-tertiary",
    },
  },
  defaultVariants: { size: "body-md", tone: "primary" },
});

export type TextProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants> & {
    /** Rendered element. Defaults to `span`. */
    as?: ElementType;
  };

/** Body text. Use `tone` for hierarchy, never a raw color. */
export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  { as, size, tone, className, ...props },
  ref,
) {
  const Component: ElementType = as ?? "span";
  return <Component ref={ref} className={cn(textVariants({ size, tone }), className)} {...props} />;
});

export { textVariants };
