"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { useFieldControl } from "../Field/Field";

export const textareaVariants = cva(
  [
    "w-full resize-y rounded-md border border-border-control bg-input-bg text-input-fg transition-colors",
    "placeholder:text-content-secondary",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    "aria-[invalid=true]:border-error-base",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "min-h-20 px-2.5 py-2 text-body-sm",
        md: "min-h-24 px-3 py-2 text-body-md",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> &
  VariantProps<typeof textareaVariants>;

/** Multi-line text input. Pair with `Field` for label, description and error wiring. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { size, className, ...props },
  ref,
) {
  const field = useFieldControl();
  const describedBy =
    [props["aria-describedby"], field?.describedBy].filter(Boolean).join(" ") || undefined;

  return (
    <textarea
      ref={ref}
      id={props.id ?? field?.id}
      required={props.required ?? field?.required}
      aria-describedby={describedBy}
      aria-invalid={props["aria-invalid"] ?? (field?.invalid ? true : undefined)}
      className={cn(textareaVariants({ size }), className)}
      {...props}
    />
  );
});
