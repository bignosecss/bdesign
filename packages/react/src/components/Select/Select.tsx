"use client";

import { Select as Primitive } from "@base-ui/react/select";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn";

const TRIGGER_CLASSES =
  "flex h-10 w-full items-center justify-between gap-2 rounded-md border border-border-control bg-input-bg px-3 text-body-md text-input-fg outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-50";

export type SelectProps = ComponentProps<typeof Primitive.Root>;
export type SelectTriggerProps = ComponentProps<typeof Primitive.Trigger> & {
  /** Shown when no value is selected. */
  placeholder?: ReactNode;
};
export type SelectContentProps = ComponentProps<typeof Primitive.Popup>;
export type SelectItemProps = ComponentProps<typeof Primitive.Item>;
export type SelectItemTextProps = ComponentProps<typeof Primitive.ItemText>;
export type SelectItemIndicatorProps = ComponentProps<typeof Primitive.ItemIndicator>;
export type SelectGroupProps = ComponentProps<typeof Primitive.Group>;
export type SelectGroupLabelProps = ComponentProps<typeof Primitive.GroupLabel>;

function Select(props: SelectProps) {
  return <Primitive.Root {...props} />;
}

function SelectTrigger({
  className,
  placeholder = "请选择",
  children,
  ref,
  ...props
}: SelectTriggerProps) {
  return (
    <Primitive.Trigger ref={ref} className={cn(TRIGGER_CLASSES, className as string)} {...props}>
      <Primitive.Value>
        {(value) =>
          value === null || value === undefined || value === "" ? (
            <span className="text-content-secondary">{placeholder}</span>
          ) : (
            String(value)
          )
        }
      </Primitive.Value>
      {children}
      <Primitive.Icon>
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 text-content-secondary">
          <path
            d="M4 6l4 4 4-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Primitive.Icon>
    </Primitive.Trigger>
  );
}

function SelectContent({ className, children, ref, ...props }: SelectContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Positioner sideOffset={4} className="z-50">
        <Primitive.Popup
          ref={ref}
          className={cn(
            "max-h-64 min-w-[var(--anchor-width)] overflow-y-auto rounded-lg border border-border-default bg-surface-default p-1 shadow-overlay outline-none",
            "scale-100 transition-[opacity,scale] duration-150 motion-reduce:transition-none",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[starting-style]:opacity-100",
            className as string,
          )}
          {...props}
        >
          {children}
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}

function SelectItem({ className, ref, ...props }: SelectItemProps) {
  return (
    <Primitive.Item
      ref={ref}
      className={cn(
        "flex cursor-default select-none items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-body-sm text-content-primary outline-none",
        "data-[highlighted]:bg-surface-muted",
        "data-[selected]:text-accent-text",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className as string,
      )}
      {...props}
    />
  );
}

function SelectItemText({ className, ref, ...props }: SelectItemTextProps) {
  return <Primitive.ItemText ref={ref} className={className as string} {...props} />;
}

function SelectItemIndicator({ className, ref, ...props }: SelectItemIndicatorProps) {
  return (
    <Primitive.ItemIndicator ref={ref} className={className as string} {...props}>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
        <path
          d="M3 8.5l3.2 3L13 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Primitive.ItemIndicator>
  );
}

function SelectGroup({ className, ref, ...props }: SelectGroupProps) {
  return <Primitive.Group ref={ref} className={cn("py-1", className as string)} {...props} />;
}

function SelectGroupLabel({ className, ref, ...props }: SelectGroupLabelProps) {
  return (
    <Primitive.GroupLabel
      ref={ref}
      className={cn("px-2.5 py-1 text-label-sm text-content-tertiary", className as string)}
      {...props}
    />
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectTrigger,
};
