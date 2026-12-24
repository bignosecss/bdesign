"use client";

import { useRender, type ComponentRenderFn, type HTMLProps } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { isValidElement, type ComponentProps, type ReactElement } from "react";
import { cn } from "../../lib/cn";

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

export type ButtonState = {
  /** Whether the button is disabled. */
  disabled: boolean;
};

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /**
     * Render another element or function instead of the default `button`. Function targets
     * keep the form-safe `type="button"` default; use an element target for links.
     */
    render?: ReactElement | ComponentRenderFn<HTMLProps, ButtonState>;
  };

/**
 * Triggers an action. Navigation belongs in a link — use `render` with an anchor or your router's Link.
 * Defaults to `type="button"` for the built-in button and function targets so it never submits a
 * form by accident.
 */
export function Button({
  variant,
  size,
  className,
  type,
  disabled,
  render,
  ref,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  // Function renderers and the built-in button keep the form-safe default; an
  // explicit non-button element (a link, for example) must not receive `type`.
  const defaultsToButton =
    render === undefined ||
    typeof render === "function" ||
    (isValidElement(render) && render.type === "button");
  const typeAttr = type ?? (defaultsToButton ? "button" : undefined);

  return useRender({
    render,
    ref,
    state: { disabled: Boolean(disabled) },
    props: {
      ...props,
      disabled,
      className: classes,
      ...(typeAttr !== undefined ? { type: typeAttr } : {}),
    },
    defaultTagName: "button",
  });
}
