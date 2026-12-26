"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ElementType, Ref } from "react";
import { cn } from "../../lib/cn";

const textVariants = cva("font-sans", {
  variants: {
    size: {
      "body-lg": "text-body-lg text-pretty",
      "body-md": "text-body-md text-pretty",
      "body-sm": "text-body-sm text-pretty",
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

export type TextProps = Omit<ComponentProps<"span">, "ref"> &
  VariantProps<typeof textVariants> & {
    /** Rendered element. Defaults to `span`. */
    as?: ElementType;
    ref?: Ref<HTMLElement>;
  };

/**
 * Body text. Use `tone` for hierarchy, never a raw color. Body sizes
 * (`body-lg`, `body-md`, `body-sm`) wrap with `text-pretty`; label and caption
 * sizes stay unwrapped so short inline labels are not affected.
 */
export function Text({ as, size, tone, className, ref, ...props }: TextProps) {
  const Component: ElementType = as ?? "span";
  return <Component ref={ref} className={cn(textVariants({ size, tone }), className)} {...props} />;
}

export { textVariants };
