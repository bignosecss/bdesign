"use client";

import {
  createContext,
  forwardRef,
  useContext,
  useId,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";

export type FieldControl = {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
};

const FieldContext = createContext<FieldControl | null>(null);

/** Read the surrounding Field's id / aria wiring. Used by Input and Textarea. */
export function useFieldControl(): FieldControl | null {
  return useContext(FieldContext);
}

export type FieldProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Visible label text. Associated with the control automatically. */
  label: string;
  /** Optional help text, referenced by `aria-describedby`. */
  description?: string;
  /** Validation message. When present the control is marked invalid. */
  error?: string;
  required?: boolean;
  children: ReactNode;
};

/**
 * Wires a label, description and error message to one control.
 * The control reads the wiring from context, so consumers never assemble ids or aria attributes.
 */
export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(
  { label, description, error, required = false, children, className, id, ...props },
  ref,
) {
  const autoId = useId();
  const controlId = id ?? `field-${autoId}`;
  const descriptionId = description ? `${controlId}-description` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div ref={ref} className={cn("flex flex-col gap-1.5", className)} {...props}>
      <label htmlFor={controlId} className="text-label-md text-content-primary">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-error-base">
            {" "}
            *
          </span>
        ) : null}
      </label>
      <FieldContext.Provider
        value={{ id: controlId, describedBy, invalid: Boolean(error), required }}
      >
        {children}
      </FieldContext.Provider>
      {description ? (
        <p id={descriptionId} className="text-body-sm text-content-secondary">
          {description}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-body-sm text-error-base">
          {error}
        </p>
      ) : null}
    </div>
  );
});
