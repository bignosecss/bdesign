"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { useFieldControl } from "../Field/Field";

export const inputVariants = cva(
  [
    "w-full rounded-md border bg-input-bg text-input-fg transition-colors",
    "placeholder:text-input-placeholder",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-input-focus-ring",
    "aria-[invalid=true]:border-error",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-9 px-2.5 text-body-sm",
        md: "h-10 px-3 text-body-md",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> &
  VariantProps<typeof inputVariants>;

/** Single-line text input. Pair with `Field` for label, description and error wiring. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size, className, type = "text", ...props },
  ref,
) {
  const field = useFieldControl();
  const describedBy =
    [props["aria-describedby"], field?.describedBy].filter(Boolean).join(" ") || undefined;

  return (
    <input
      ref={ref}
      type={type}
      id={props.id ?? field?.id}
      required={props.required ?? field?.required}
      aria-describedby={describedBy}
      aria-invalid={props["aria-invalid"] ?? (field?.invalid ? true : undefined)}
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  );
});
