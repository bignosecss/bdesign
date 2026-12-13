"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { Slot } from "../../lib/slot";

export const buttonVariants = cva(
  [
    "md-state inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full",
    "font-sans font-medium select-none transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      variant: {
        filled:
          "bg-button-primary-bg text-button-primary-fg [--overlay-color:var(--button-primary-fg)]",
        tonal:
          "bg-button-secondary-bg text-button-secondary-fg [--overlay-color:var(--button-secondary-fg)]",
        text: "bg-transparent text-accent-text [--overlay-color:var(--accent-text)]",
        outlined:
          "border border-border-strong bg-transparent text-accent-text [--overlay-color:var(--accent-text)]",
        ghost: "bg-transparent text-content-primary [--overlay-color:var(--content-primary)]",
      },
      size: {
        xs: "h-7 px-2 text-caption",
        sm: "h-10 px-4 text-label-sm",
        md: "h-12 px-6 text-label-md",
        lg: "h-14 px-8 text-body-lg",
      },
    },
    defaultVariants: { variant: "filled", size: "md" },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element instead of a `button`, merging props and ref. */
    asChild?: boolean;
  };

/**
 * Triggers an action. Navigation belongs in a link — use `asChild` with your router's Link.
 * Defaults to `type="button"` so it never submits a form by accident.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, asChild = false, className, type, ...props },
  ref,
) {
  const classes = cn(buttonVariants({ variant, size }), className);

  if (asChild) {
    return <Slot ref={ref} className={classes} {...props} />;
  }

  return <button ref={ref} type={type ?? "button"} className={classes} {...props} />;
});
