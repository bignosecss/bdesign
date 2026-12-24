"use client";

import { useRender, type ComponentRenderFn, type HTMLProps } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { isValidElement, type ComponentProps, type ReactElement } from "react";
import { cn } from "../../lib/cn";

export const iconButtonVariants = cva(
  [
    "md-state inline-flex shrink-0 items-center justify-center rounded-full",
    "font-sans transition-colors",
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
        sm: "size-10",
        md: "size-12",
        lg: "size-14",
      },
    },
    defaultVariants: { variant: "ghost", size: "md" },
  },
);

export type IconButtonState = {
  /** Whether the button is disabled. */
  disabled: boolean;
};

export type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> &
  VariantProps<typeof iconButtonVariants> & {
    /** Accessible name. Required: an icon alone carries no text. */
    label: string;
    /**
     * Render another element or function instead of the default `button`. Function targets
     * keep the form-safe `type="button"` default; use an element target for links.
     */
    render?: ReactElement | ComponentRenderFn<HTMLProps, IconButtonState>;
  };

/** An icon-only action. `label` is mandatory and becomes `aria-label`. */
export function IconButton({
  variant,
  size,
  label,
  className,
  type,
  disabled,
  render,
  ref,
  ...props
}: IconButtonProps) {
  const classes = cn(iconButtonVariants({ variant, size }), className);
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
      "aria-label": label,
      className: classes,
      ...(typeAttr !== undefined ? { type: typeAttr } : {}),
    },
    defaultTagName: "button",
  });
}
