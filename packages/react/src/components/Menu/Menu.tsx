"use client";

import { Menu as Primitive } from "@base-ui/react/menu";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ComponentProps,
} from "react";
import { cn } from "../../lib/cn";

export type MenuProps = ComponentProps<typeof Primitive.Root>;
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
export type MenuItemProps = ComponentProps<typeof Primitive.Item>;
export type MenuGroupProps = ComponentProps<typeof Primitive.Group>;
export type MenuGroupLabelProps = ComponentProps<typeof Primitive.GroupLabel>;
export type MenuRadioGroupProps = ComponentProps<typeof Primitive.RadioGroup>;
export type MenuRadioItemProps = ComponentProps<typeof Primitive.RadioItem>;
export type MenuRadioItemIndicatorProps = ComponentProps<typeof Primitive.RadioItemIndicator>;
export type MenuSeparatorProps = ComponentProps<typeof Primitive.Separator>;

type MenuCloseState = { closeReason: string | null };
type MenuOpenChangeDetails = Parameters<NonNullable<MenuProps["onOpenChange"]>>[1];
type FinalFocusOption = NonNullable<MenuContentProps["finalFocus"]>;
type FinalFocusFn = Extract<FinalFocusOption, (...args: never[]) => unknown>;

const MenuCloseContext = createContext<MenuCloseState | null>(null);

/**
 * Tracks the close reason so pointer outside presses can skip returning focus to
 * the trigger, while every other close keeps Base UI's default focus handling
 * (dialogs and inline rename inputs that move focus still win).
 */
function Menu({ onOpenChange, children, ...props }: MenuProps) {
  const [closeReason, setCloseReason] = useState<string | null>(null);
  const context = useMemo(() => ({ closeReason }), [closeReason]);
  const handleOpenChange = (open: boolean, details: MenuOpenChangeDetails) => {
    setCloseReason(open || !details ? null : String(details.reason));
    onOpenChange?.(open, details);
  };
  return (
    <MenuCloseContext.Provider value={context}>
      <Primitive.Root {...props} onOpenChange={handleOpenChange}>
        {children}
      </Primitive.Root>
    </MenuCloseContext.Provider>
  );
}

function MenuTrigger({ ref, ...props }: MenuTriggerProps) {
  return <Primitive.Trigger ref={ref} {...props} />;
}

function MenuContent({
  className,
  children,
  ref,
  side,
  align,
  sideOffset = 6,
  alignOffset,
  collisionPadding,
  finalFocus,
  ...props
}: MenuContentProps) {
  const closeState = useContext(MenuCloseContext);
  const outsidePressFinalFocus = useCallback<FinalFocusFn>(
    (closeType) => closeType === "keyboard",
    [],
  );
  // Only override the default focus return for pointer outside presses; item presses and
  // keyboard closes keep Base UI's default so dialogs and inline editors keep their focus.
  const resolvedFinalFocus =
    finalFocus ??
    (closeState?.closeReason === "outside-press" ? outsidePressFinalFocus : undefined);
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
          finalFocus={resolvedFinalFocus}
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

function MenuItem({ className, ref, ...props }: MenuItemProps) {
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

function MenuGroup({ className, ref, ...props }: MenuGroupProps) {
  return <Primitive.Group ref={ref} className={cn("py-1", className as string)} {...props} />;
}

function MenuGroupLabel({ className, ref, ...props }: MenuGroupLabelProps) {
  return (
    <Primitive.GroupLabel
      ref={ref}
      className={cn("px-2.5 py-1 text-label-sm text-content-tertiary", className as string)}
      {...props}
    />
  );
}

function MenuRadioGroup({ className, ref, ...props }: MenuRadioGroupProps) {
  return (
    <Primitive.RadioGroup
      ref={ref}
      className={cn("flex flex-col", className as string)}
      {...props}
    />
  );
}

function MenuRadioItem({ className, ref, ...props }: MenuRadioItemProps) {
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

function MenuRadioItemIndicator({ className, ref, ...props }: MenuRadioItemIndicatorProps) {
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

function MenuSeparator({ className, ref, ...props }: MenuSeparatorProps) {
  return (
    <Primitive.Separator
      ref={ref}
      className={cn("my-1 h-px bg-border-default", className)}
      {...props}
    />
  );
}

export {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
  MenuSeparator,
  MenuTrigger,
};
