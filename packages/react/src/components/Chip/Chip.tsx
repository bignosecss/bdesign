"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "../../lib/cn";

export const chipVariants = cva(
  [
    "inline-flex items-center gap-1 rounded-full border font-sans font-medium transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      selected: {
        true: "border-accent-base bg-accent-container text-accent-container-foreground",
        false: "border-border-default bg-surface-default text-content-secondary",
      },
    },
    defaultVariants: { selected: false },
  },
);

export type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onRemove"> &
  VariantProps<typeof chipVariants> & {
    /** Toggle state. Rendered as `aria-pressed`. */
    selected?: boolean;
    /** When present, renders a separate remove button next to the chip label. */
    onRemove?: () => void;
    /** Accessible name for the remove button. Defaults to a generic label. */
    removeLabel?: string;
    children: ReactNode;
  };

/**
 * A filter or token the user can select, and optionally remove.
 * A removable chip is two controls, so it renders a wrapper with two buttons.
 */
export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  { selected = false, onRemove, removeLabel = "移除", className, children, ...props },
  ref,
) {
  const labelClasses = cn(chipVariants({ selected }), "h-7 px-3 text-label-sm", className);

  if (onRemove) {
    return (
      <span className={cn(chipVariants({ selected }), "h-7 pr-1 pl-3 text-label-sm", className)}>
        <button ref={ref} type="button" aria-pressed={selected} className="outline-none" {...props}>
          {children}
        </button>
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          className="inline-flex size-5 items-center justify-center rounded-full hover:bg-accent-muted-container focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus-ring"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3">
            <path
              d="M4 4l8 8M12 4l-8 8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </span>
    );
  }

  return (
    <button ref={ref} type="button" aria-pressed={selected} className={labelClasses} {...props}>
      {children}
    </button>
  );
});
