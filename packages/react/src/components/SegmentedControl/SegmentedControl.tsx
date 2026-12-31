"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "../../lib/cn";

export type SegmentedControlOption = {
  /** Stable option value passed to `onValueChange`. */
  value: string;
  /** Visible short label. */
  label: string;
  /** Disables this option only. */
  disabled?: boolean;
};

export type SegmentedControlProps = Omit<ComponentProps<"fieldset">, "disabled"> & {
  /** Accessible name for the group; rendered as a visually hidden legend. Required. */
  label: string;
  /** Two to five mutually exclusive options. */
  options: readonly SegmentedControlOption[];
  /** Selected option value; controlled. */
  value: string;
  /** Called with the selected option value. */
  onValueChange: (value: string) => void;
  /** Disables the whole group. */
  disabled?: boolean;
};

/**
 * Single-select segmented control built from native radio inputs inside a
 * fieldset. The selected option uses a neutral raised thumb so settings stay
 * calm; one accent is reserved for focus. Controlled: it never stores the
 * selection locally.
 */
export function SegmentedControl({
  label,
  options,
  value,
  onValueChange,
  disabled = false,
  className,
  ...props
}: SegmentedControlProps) {
  const name = useId();

  return (
    <fieldset
      disabled={disabled}
      data-part="segmented-control"
      className={cn("m-0 min-w-0 border-0 p-0", className)}
      {...props}
    >
      <legend className="sr-only">{label}</legend>
      <div
        data-part="track"
        className="inline-flex items-center gap-1 rounded-full bg-surface-muted p-1"
      >
        {options.map((option) => {
          const selected = option.value === value;
          const optionDisabled = disabled || Boolean(option.disabled);
          return (
            <label
              key={option.value}
              data-part="option"
              data-selected={selected ? "true" : "false"}
              className={cn(
                "inline-flex h-8 items-center rounded-full px-3 text-label-md whitespace-nowrap transition-colors",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring",
                selected
                  ? "bg-surface-default text-content-primary shadow-sm"
                  : "text-content-secondary hover:text-content-primary",
                optionDisabled && "cursor-not-allowed opacity-50 hover:text-content-secondary",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                disabled={optionDisabled}
                onChange={() => {
                  if (!optionDisabled) onValueChange(option.value);
                }}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
