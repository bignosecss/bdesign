"use client";

import { Menu as Primitive } from "@base-ui/react/menu";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

const Root = Primitive.Root;

export type MenuTriggerProps = ComponentProps<typeof Primitive.Trigger>;

export type MenuContentProps = ComponentProps<typeof Primitive.Popup> & {
  /** Which side of the trigger the menu opens on. */
  side?: ComponentProps<typeof Primitive.Positioner>["side"];
  /** How the menu aligns along that side. */
  align?: ComponentProps<typeof Primitive.Positioner>["align"];
  /** Distance between the trigger and the menu; defaults to 6px. */
  sideOffset?: ComponentProps<typeof Primitive.Positioner>["sideOffset"];
  /** Offset along the alignment axis. */
  alignOffset?: ComponentProps<typeof Primitive.Positioner>["alignOffset"];
  /** Viewport padding kept clear while the menu stays in view. */
  collisionPadding?: ComponentProps<typeof Primitive.Positioner>["collisionPadding"];
};

function Trigger({ ref, ...props }: MenuTriggerProps) {
  return <Primitive.Trigger ref={ref} {...props} />;
}

function Content({
  className,
  children,
  ref,
  side,
  align,
  sideOffset = 6,
  alignOffset,
  collisionPadding,
  ...props
}: MenuContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className="z-50"
      >
        <Primitive.Popup
          ref={ref}
          className={cn(
            "min-w-44 rounded-lg border border-border-default bg-surface-default p-1 shadow-overlay outline-none",
            "origin-[var(--transform-origin)] scale-100 transition-[opacity,scale] duration-150 motion-reduce:transition-none",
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

function Item({ className, ref, ...props }: ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item
      ref={ref}
      className={cn(
        "flex cursor-default select-none items-center gap-2 rounded-md px-2.5 py-1.5 text-body-sm text-content-primary outline-none",
        "data-[highlighted]:bg-surface-muted",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className as string,
      )}
      {...props}
    />
  );
}

function Group({ className, ref, ...props }: ComponentProps<typeof Primitive.Group>) {
  return <Primitive.Group ref={ref} className={cn("py-1", className as string)} {...props} />;
}

function RadioGroup({ className, ref, ...props }: ComponentProps<typeof Primitive.RadioGroup>) {
  return (
    <Primitive.RadioGroup
      ref={ref}
      className={cn("flex flex-col", className as string)}
      {...props}
    />
  );
}

function RadioItem({ className, ref, ...props }: ComponentProps<typeof Primitive.RadioItem>) {
  return (
    <Primitive.RadioItem
      ref={ref}
      className={cn(
        "flex cursor-default select-none items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-body-sm text-content-primary outline-none",
        "data-[highlighted]:bg-surface-muted",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className as string,
      )}
      {...props}
    />
  );
}

function RadioItemIndicator({
  className,
  ref,
  ...props
}: ComponentProps<typeof Primitive.RadioItemIndicator>) {
  return (
    <Primitive.RadioItemIndicator
      ref={ref}
      className={cn(
        "flex size-3.5 shrink-0 items-center justify-center text-accent-text",
        className as string,
      )}
      {...props}
    >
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
    </Primitive.RadioItemIndicator>
  );
}

function GroupLabel({ className, ref, ...props }: ComponentProps<typeof Primitive.GroupLabel>) {
  return (
    <Primitive.GroupLabel
      ref={ref}
      className={cn("px-2.5 py-1 text-label-sm text-content-tertiary", className as string)}
      {...props}
    />
  );
}

function Separator({ className, ref, ...props }: ComponentProps<typeof Primitive.Separator>) {
  return (
    <Primitive.Separator
      ref={ref}
      className={cn("my-1 h-px bg-border-default", className)}
      {...props}
    />
  );
}

type MenuComponent = typeof Root & {
  Trigger: typeof Trigger;
  Content: typeof Content;
  Item: typeof Item;
  Group: typeof Group;
  GroupLabel: typeof GroupLabel;
  RadioGroup: typeof RadioGroup;
  RadioItem: typeof RadioItem;
  RadioItemIndicator: typeof RadioItemIndicator;
  Separator: typeof Separator;
};

export const Menu: MenuComponent = Object.assign(Root, {
  Trigger,
  Content,
  Item,
  Group,
  GroupLabel,
  RadioGroup,
  RadioItem,
  RadioItemIndicator,
  Separator,
});

export { Content as MenuContent, Item as MenuItem, Root as MenuRoot };
