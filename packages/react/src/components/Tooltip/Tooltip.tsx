"use client";

import { Tooltip as Primitive } from "@base-ui/react/tooltip";
import type { ComponentRenderFn, HTMLProps } from "@base-ui/react/use-render";
import {
  createContext,
  useContext,
  useId,
  useState,
  type ComponentProps,
  type ReactElement,
  type Ref,
} from "react";
import { cn } from "../../lib/cn";

const DEFAULT_OPEN_DELAY = 500;

type TooltipContextValue = {
  id: string;
  open: boolean;
};

const TooltipContext = createContext<TooltipContextValue | null>(null);

function useTooltipContext(): TooltipContextValue {
  const context = useContext(TooltipContext);
  if (!context) {
    throw new Error("Tooltip parts must be used inside <Tooltip>.");
  }
  return context;
}

export type TooltipProps = ComponentProps<typeof Primitive.Root>;
type OpenChangeDetails = Parameters<NonNullable<TooltipProps["onOpenChange"]>>[1];

/**
 * Root of a short hover or focus hint attached to an action or control. The
 * tooltip does not replace the trigger's accessible name: keep `aria-label` or
 * visible text on the trigger and use the tooltip as supplemental description.
 */
function Tooltip({ open, defaultOpen, onOpenChange, children, ...props }: TooltipProps) {
  const id = useId();
  const [trackedOpen, setTrackedOpen] = useState(Boolean(defaultOpen));
  const visibleOpen = open ?? trackedOpen;

  const handleOpenChange = (next: boolean, details: OpenChangeDetails) => {
    let canceled = false;
    // Preserve Base UI's cancel contract so controlled callers can keep the
    // tooltip open from onOpenChange.
    const forwarded = Object.create(details) as OpenChangeDetails;
    forwarded.cancel = () => {
      canceled = true;
      details.cancel();
    };
    onOpenChange?.(next, forwarded);
    if (!canceled) setTrackedOpen(next);
  };

  return (
    <TooltipContext.Provider value={{ id, open: visibleOpen }}>
      <Primitive.Root
        {...props}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={handleOpenChange}
      >
        {children}
      </Primitive.Root>
    </TooltipContext.Provider>
  );
}

export type TooltipTriggerProps = Omit<
  ComponentProps<typeof Primitive.Trigger>,
  "render" | "ref"
> & {
  /** Ref to the rendered trigger element, a `button` by default. */
  ref?: Ref<HTMLButtonElement>;
  /** Render another element or button-rendering function instead of the default `button`. */
  render?: ReactElement | ComponentRenderFn<HTMLProps, { open: boolean }>;
};

/**
 * The trigger that opens the tooltip on hover or keyboard focus. It renders a
 * native `<button type="button">` by default and exposes `aria-describedby`
 * pointing at the open tooltip without changing the trigger's accessible name.
 */
function TooltipTrigger({
  render,
  ref,
  delay = DEFAULT_OPEN_DELAY,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TooltipTriggerProps) {
  const { id, open } = useTooltipContext();
  const describedBy =
    [ariaDescribedBy, open ? id : undefined].filter(Boolean).join(" ") || undefined;

  return (
    <Primitive.Trigger
      ref={ref}
      {...props}
      delay={delay}
      aria-describedby={describedBy}
      render={render ?? <button type="button" />}
    />
  );
}

export type TooltipContentProps = ComponentProps<typeof Primitive.Popup> & {
  /** Side of the trigger the tooltip opens on. @default "top" */
  side?: ComponentProps<typeof Primitive.Positioner>["side"];
  /** Alignment along the chosen side. @default "center" */
  align?: ComponentProps<typeof Primitive.Positioner>["align"];
  /** Gap between the trigger and the tooltip, in pixels. @default 6 */
  sideOffset?: number;
  /** Shift along the alignment axis, in pixels. @default 0 */
  alignOffset?: number;
  /** Distance kept from the viewport edge when the tooltip flips or shifts, in pixels. @default 8 */
  collisionPadding?: number;
};

/**
 * The floating hint: Portal + Positioner + Popup. It carries `role="tooltip"`
 * and is referenced through the trigger's `aria-describedby` while open.
 * Motion animates only `opacity` and `scale` with the state-change token and
 * is disabled under `prefers-reduced-motion: reduce`.
 */
function TooltipContent({
  className,
  children,
  side = "top",
  align = "center",
  sideOffset = 6,
  alignOffset,
  collisionPadding = 8,
  ...props
}: TooltipContentProps) {
  const { id } = useTooltipContext();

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
          role="tooltip"
          data-tooltip=""
          id={id}
          {...props}
          className={cn(
            "max-w-[min(18rem,calc(100vw-1rem))] rounded-md bg-content-primary px-3 py-1.5 text-label-sm text-surface-default shadow-overlay outline-none",
            "origin-[var(--transform-origin)] scale-100 opacity-100 transition-[opacity,scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[starting-style]:opacity-100",
            "motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[ending-style]:opacity-100",
            className as string,
          )}
        >
          {children}
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}

export type TooltipProviderProps = ComponentProps<typeof Primitive.Provider>;

/**
 * Optional grouping wrapper. Adjacent tooltips inside one provider share the
 * open delay so moving across a toolbar opens the next hint immediately.
 */
function TooltipProvider(props: TooltipProviderProps) {
  return <Primitive.Provider {...props} />;
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
