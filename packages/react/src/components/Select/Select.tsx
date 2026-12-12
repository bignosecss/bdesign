"use client";

import { Select as Primitive } from "@base-ui-components/react/select";
import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/cn";

const Root = Primitive.Root;

const TRIGGER_CLASSES =
  "flex h-10 w-full items-center justify-between gap-2 rounded-md border border-border-control bg-input-bg px-3 text-body-md text-input-fg outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-50";

export type SelectTriggerProps = ComponentProps<typeof Primitive.Trigger> & {
  /** Shown when no value is selected. */
  placeholder?: ReactNode;
};

const Trigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(function Trigger(
  { className, placeholder = "请选择", children, ...props },
  ref,
) {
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
});

const Content = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.Popup>>(function Content(
  { className, children, ...props },
  ref,
) {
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
});

const Item = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.Item>>(function Item(
  { className, ...props },
  ref,
) {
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
});

const ItemText = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.ItemText>>(
  function ItemText({ className, ...props }, ref) {
    return <Primitive.ItemText ref={ref} className={className as string} {...props} />;
  },
);

const ItemIndicator = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.ItemIndicator>>(
  function ItemIndicator({ className, ...props }, ref) {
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
  },
);

const Group = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.Group>>(function Group(
  { className, ...props },
  ref,
) {
  return <Primitive.Group ref={ref} className={cn("py-1", className as string)} {...props} />;
});

const GroupLabel = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.GroupLabel>>(
  function GroupLabel({ className, ...props }, ref) {
    return (
      <Primitive.GroupLabel
        ref={ref}
        className={cn("px-2.5 py-1 text-label-sm text-content-tertiary", className as string)}
        {...props}
      />
    );
  },
);

export const Select = Object.assign(Root, {
  Trigger,
  Content,
  Item,
  ItemText,
  ItemIndicator,
  Group,
  GroupLabel,
});

export { Content as SelectContent, Item as SelectItem, Root as SelectRoot };
