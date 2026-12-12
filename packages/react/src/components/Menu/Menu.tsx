"use client";

import { Menu as Primitive } from "@base-ui-components/react/menu";
import { forwardRef, type ComponentProps, type HTMLAttributes } from "react";
import { asChildRender } from "../../lib/as-child";
import { cn } from "../../lib/cn";

const Root = Primitive.Root;

export type MenuTriggerProps = ComponentProps<typeof Primitive.Trigger> & { asChild?: boolean };

const Trigger = forwardRef<HTMLButtonElement, MenuTriggerProps>(function Trigger(
  { asChild, children, ...props },
  ref,
) {
  const render = asChildRender(asChild, children);
  if (render) return <Primitive.Trigger ref={ref} render={render} {...props} />;
  return (
    <Primitive.Trigger ref={ref} {...props}>
      {children}
    </Primitive.Trigger>
  );
});

const Content = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.Popup>>(function Content(
  { className, children, ...props },
  ref,
) {
  return (
    <Primitive.Portal>
      <Primitive.Positioner sideOffset={6} className="z-50">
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
});

const Item = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.Item>>(function Item(
  { className, ...props },
  ref,
) {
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
});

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

const Separator = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function Separator(
  { className, ...props },
  ref,
) {
  return (
    <Primitive.Separator
      ref={ref}
      className={cn("my-1 h-px bg-border-default", className)}
      {...(props as object)}
    />
  );
});

type MenuComponent = typeof Root & {
  Trigger: typeof Trigger;
  Content: typeof Content;
  Item: typeof Item;
  Group: typeof Group;
  GroupLabel: typeof GroupLabel;
  Separator: typeof Separator;
};

export const Menu: MenuComponent = Object.assign(Root, {
  Trigger,
  Content,
  Item,
  Group,
  GroupLabel,
  Separator,
});

export { Content as MenuContent, Item as MenuItem, Root as MenuRoot };
