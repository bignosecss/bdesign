"use client";

import { PreviewCard as Primitive } from "@base-ui-components/react/preview-card";
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { asChildRender } from "../../lib/as-child";
import { cn } from "../../lib/cn";

type RootProps = ComponentProps<typeof Primitive.Root>;
type OpenChangeDetails = Parameters<NonNullable<RootProps["onOpenChange"]>>[1];
type OpenReason = "trigger-press" | "trigger-hover" | "trigger-focus" | "none";

const DEFAULT_OPEN_DELAY = 600;
const DEFAULT_CLOSE_DELAY = 300;
const DEFAULT_SIDE_OFFSET = 8;

const TABBABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button",
  "input",
  "select",
  "textarea",
  "iframe",
  "object",
  "embed",
  "[contenteditable='true']",
  "[tabindex]",
].join(",");

/**
 * Elements inside the card that sequential focus navigation can reach.
 * A radio group contributes one stop: the checked radio, or the first radio
 * when none is checked, so moving focus into the card lands on the selected
 * option instead of an arbitrary one.
 */
function getTabbableElements(root: HTMLElement): HTMLElement[] {
  const candidates = Array.from(root.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR));
  const radioGroups = new Map<string, HTMLInputElement[]>();
  for (const element of candidates) {
    if (element instanceof HTMLInputElement && element.type === "radio" && element.name) {
      const group = radioGroups.get(element.name) ?? [];
      group.push(element);
      radioGroups.set(element.name, group);
    }
  }
  const tabbableRadios = new Set<HTMLInputElement>();
  for (const group of radioGroups.values()) {
    const stop = group.find((radio) => radio.checked) ?? group[0];
    if (stop) tabbableRadios.add(stop);
  }
  return candidates.filter((element) => {
    if (element.matches(":disabled")) return false;
    if (element.tabIndex < 0) return false;
    if (element instanceof HTMLInputElement && element.type === "hidden") return false;
    if (element.hidden || element.closest("[hidden], [inert]")) return false;
    if (element.getAttribute("aria-hidden") === "true") return false;
    if (element instanceof HTMLInputElement && element.type === "radio" && element.name) {
      return tabbableRadios.has(element);
    }
    return true;
  });
}

function isInside(node: HTMLElement | null, target: EventTarget | null): boolean {
  return node !== null && target instanceof Node && node.contains(target);
}

/** Base UI classifies mouse and pen as mouse-like hover pointers; touch never hovers. */
function isMouseLikePointer(pointerType: string): boolean {
  return pointerType === "mouse" || pointerType === "pen";
}

type ViewportRect = { left: number; top: number; right: number; bottom: number };

const POINTER_TRAVEL_PAD = 4;

function viewportRectOf(element: HTMLElement | null): ViewportRect | null {
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  // jsdom has no layout: zero-size rects mean geometry cannot be trusted.
  if (rect.width === 0 && rect.height === 0) return null;
  return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
}

function pointInRect(x: number, y: number, rect: ViewportRect, pad = 0): boolean {
  return (
    x >= rect.left - pad && x <= rect.right + pad && y >= rect.top - pad && y <= rect.bottom + pad
  );
}

/**
 * Base UI's safe polygon keeps the card open while the pointer travels
 * between the trigger and the popup (and pauses inside that corridor). The
 * wrapper applies the same rule to its own post-interaction close timer.
 */
function pointInTravelZone(
  x: number,
  y: number,
  trigger: ViewportRect | null,
  content: ViewportRect | null,
): boolean {
  if (trigger && pointInRect(x, y, trigger, POINTER_TRAVEL_PAD)) return true;
  if (content && pointInRect(x, y, content, POINTER_TRAVEL_PAD)) return true;
  if (!trigger || !content) return false;

  const overlapY = Math.min(trigger.bottom, content.bottom);
  const gapEndY = Math.max(trigger.top, content.top);
  const gapStartX = Math.min(trigger.right, content.right);
  const gapEndX = Math.max(trigger.left, content.left);
  const columnLeft = Math.min(trigger.left, content.left) - POINTER_TRAVEL_PAD;
  const columnRight = Math.max(trigger.right, content.right) + POINTER_TRAVEL_PAD;
  const rowTop = Math.min(trigger.top, content.top) - POINTER_TRAVEL_PAD;
  const rowBottom = Math.max(trigger.bottom, content.bottom) + POINTER_TRAVEL_PAD;

  // Vertical bridge: columns spanning both rects, through the gap between them.
  if (
    overlapY <= gapEndY &&
    y >= overlapY - POINTER_TRAVEL_PAD &&
    y <= gapEndY + POINTER_TRAVEL_PAD &&
    x >= columnLeft &&
    x <= columnRight
  ) {
    return true;
  }
  // Horizontal bridge for side placements.
  if (
    gapStartX <= gapEndX &&
    x >= gapStartX - POINTER_TRAVEL_PAD &&
    x <= gapEndX + POINTER_TRAVEL_PAD &&
    y >= rowTop &&
    y <= rowBottom
  ) {
    return true;
  }
  return false;
}

/** Shape-compatible Base UI change details for opens and closes the wrapper starts itself. */
function createEventDetails(
  reason: OpenReason,
  event: Event,
  trigger?: Element,
): OpenChangeDetails {
  let canceled = false;
  let allowPropagation = false;
  const details = {
    reason,
    event,
    trigger,
    cancel() {
      canceled = true;
    },
    allowPropagation() {
      allowPropagation = true;
    },
    get isCanceled() {
      return canceled;
    },
    get isPropagationAllowed() {
      return allowPropagation;
    },
  };
  return details as unknown as OpenChangeDetails;
}

type HoverCardContextValue = {
  open: boolean;
  contentId: string;
  triggerRef: { current: HTMLElement | null };
  contentRef: { current: HTMLDivElement | null };
  registerTrigger: (element: HTMLElement | null) => void;
  registerContent: (element: HTMLDivElement | null) => void;
  setCloseDelay: (delay: number) => void;
  activate: (event: Event) => void;
  openAndFocus: (edge: "first" | "last", event: Event) => void;
  flushPendingFocus: () => void;
  handleTriggerBlur: () => void;
  handleTriggerPointerEnter: (event: ReactPointerEvent<Element>) => void;
  handleTriggerPointerLeave: (event: ReactPointerEvent<Element>) => void;
  handleContentPointerEnter: (event: ReactPointerEvent<Element>) => void;
  handleContentPointerLeave: (event: ReactPointerEvent<Element>) => void;
  handleContentBlur: (event: FocusEvent<Element>) => void;
  handleContentKeyDown: (event: KeyboardEvent<Element>) => void;
};

const HoverCardContext = createContext<HoverCardContextValue | null>(null);

function useHoverCardContext(): HoverCardContextValue {
  const context = useContext(HoverCardContext);
  if (!context) throw new Error("HoverCard parts must be rendered inside HoverCard.");
  return context;
}

export type HoverCardRootProps = RootProps;

/**
 * Root of a hover card. Owns the open state and the focus hand-off between the
 * trigger and the portalled card. Pass `open` and `onOpenChange` for controlled
 * use, or `defaultOpen` for the initial uncontrolled state. `onOpenChange`
 * receives Base UI change details; calling `eventDetails.cancel()` keeps the
 * card open.
 */
function Root({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onOpenChangeComplete,
  actionsRef,
  children,
}: HoverCardRootProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const openRef = useRef(open);
  const contentId = useId();
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const closeDelayRef = useRef(DEFAULT_CLOSE_DELAY);
  const closeTimerRef = useRef<number | null>(null);
  const pointerMoveCleanupRef = useRef<(() => void) | null>(null);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const pendingFocusRef = useRef<"first" | "last" | null>(null);
  // Set when the card closes while the trigger is focused (or focus returns to
  // it). Base UI's focus-open timer runs on a delay and does not check whether
  // the card was closed in between, so the echo of that focus is cancelled once.
  const suppressFocusOpenRef = useRef(false);

  openRef.current = open;

  const clearPointerClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (pointerMoveCleanupRef.current) {
      pointerMoveCleanupRef.current();
      pointerMoveCleanupRef.current = null;
    }
  }, []);

  const updateOpen = useCallback(
    (next: boolean, details: OpenChangeDetails): boolean => {
      if (next === openRef.current) return false;
      onOpenChange?.(next, details);
      if (details.isCanceled) return false;
      openRef.current = next;
      clearPointerClose();
      if (!next) {
        pendingFocusRef.current = null;
        const trigger = triggerRef.current;
        if (typeof document !== "undefined") {
          const active = document.activeElement;
          const content = contentRef.current;
          const focusInsideContent =
            content !== null && active instanceof Node && content.contains(active);
          // Closing while focus sits inside the popup would drop focus to
          // <body>. Return it to the trigger and cancel the delayed focus-open
          // echo. An outside press is a pointer gesture that manages its own
          // focus target, so it must not pull focus back to the trigger.
          if (trigger && details.reason !== "outside-press") {
            if (focusInsideContent) {
              suppressFocusOpenRef.current = true;
              trigger.focus();
            } else if (trigger === active) {
              suppressFocusOpenRef.current = true;
            }
          }
        }
      }
      if (openProp === undefined) setUncontrolledOpen(next);
      return true;
    },
    [clearPointerClose, onOpenChange, openProp],
  );

  const handleRootOpenChange = useCallback(
    (next: boolean, details: OpenChangeDetails) => {
      if (next && details.reason === "trigger-focus" && suppressFocusOpenRef.current) {
        suppressFocusOpenRef.current = false;
        if (!openRef.current) {
          details.cancel();
          return;
        }
      }
      updateOpen(next, details);
    },
    [updateOpen],
  );

  const focusContent = useCallback((edge: "first" | "last"): boolean => {
    const content = contentRef.current;
    if (!content) return false;
    const items = getTabbableElements(content);
    const target = edge === "first" ? items[0] : items[items.length - 1];
    if (!target) return false;
    target.focus();
    return true;
  }, []);

  const activate = useCallback(
    (event: Event) => {
      if (openRef.current) {
        if (contentRef.current) {
          pendingFocusRef.current = null;
          focusContent("first");
        } else {
          pendingFocusRef.current = "first";
        }
        return;
      }
      updateOpen(true, createEventDetails("trigger-press", event, triggerRef.current ?? undefined));
    },
    [focusContent, updateOpen],
  );

  const openAndFocus = useCallback(
    (edge: "first" | "last", event: Event) => {
      if (openRef.current) {
        if (contentRef.current) {
          pendingFocusRef.current = null;
          focusContent(edge);
        } else {
          pendingFocusRef.current = edge;
        }
        return;
      }
      pendingFocusRef.current = edge;
      const changed = updateOpen(
        true,
        createEventDetails("trigger-press", event, triggerRef.current ?? undefined),
      );
      if (!changed) pendingFocusRef.current = null;
    },
    [focusContent, updateOpen],
  );

  // The popup mounts one commit after open flips (the portal node is created
  // in a layout effect), so a pending focus request is retried when the popup
  // ref attaches if the DOM node does not exist yet. Once the popup exists the
  // request settles even when the content has no tabbable control: focus then
  // stays where it was (the trigger) and the card simply remains open.
  const flushPendingFocus = useCallback(() => {
    const edge = pendingFocusRef.current;
    if (!edge || !contentRef.current) return;
    pendingFocusRef.current = null;
    focusContent(edge);
  }, [focusContent]);

  useEffect(() => {
    if (!open) {
      clearPointerClose();
      pendingFocusRef.current = null;
      if (typeof document !== "undefined" && triggerRef.current === document.activeElement) {
        suppressFocusOpenRef.current = true;
      }
      return;
    }
    flushPendingFocus();
  }, [open, flushPendingFocus, clearPointerClose]);

  useEffect(() => clearPointerClose, [clearPointerClose]);

  const schedulePointerClose = useCallback(
    (event: ReactPointerEvent<Element>) => {
      if (!isMouseLikePointer(event.pointerType) || !openRef.current) return;
      clearPointerClose();
      const related = event.relatedTarget;
      if (isInside(triggerRef.current, related) || isInside(contentRef.current, related)) {
        return;
      }
      const nativeEvent = event.nativeEvent;
      const doc = triggerRef.current?.ownerDocument ?? document;
      lastPointerRef.current = { x: event.clientX, y: event.clientY };

      const inTravelZone = () =>
        pointInTravelZone(
          lastPointerRef.current.x,
          lastPointerRef.current.y,
          viewportRectOf(triggerRef.current),
          viewportRectOf(contentRef.current),
        );

      const startCloseTimer = (delay: number) => {
        if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = window.setTimeout(() => {
          closeTimerRef.current = null;
          if (!openRef.current || inTravelZone()) return;
          updateOpen(
            false,
            createEventDetails("trigger-hover", nativeEvent, triggerRef.current ?? undefined),
          );
        }, delay);
      };

      const onPointerMove = (moveEvent: PointerEvent) => {
        if (!isMouseLikePointer(moveEvent.pointerType)) return;
        lastPointerRef.current = { x: moveEvent.clientX, y: moveEvent.clientY };
        if (inTravelZone()) {
          // Moving toward or across the gap behaves like Base UI's safe
          // polygon: stay open even if the pointer pauses there.
          if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
          }
          return;
        }
        if (closeTimerRef.current === null) startCloseTimer(closeDelayRef.current);
      };

      doc.addEventListener("pointermove", onPointerMove);
      pointerMoveCleanupRef.current = () => doc.removeEventListener("pointermove", onPointerMove);
      startCloseTimer(closeDelayRef.current);
    },
    [clearPointerClose, updateOpen],
  );

  const registerTrigger = useCallback((element: HTMLElement | null) => {
    triggerRef.current = element;
  }, []);

  const registerContent = useCallback(
    (element: HTMLDivElement | null) => {
      contentRef.current = element;
      // The portal mounts the popup one commit after `open` flips; a pending
      // ArrowDown/ArrowUp focus request is fulfilled as soon as the node lands.
      if (element) flushPendingFocus();
    },
    [flushPendingFocus],
  );

  const setCloseDelay = useCallback((delay: number) => {
    closeDelayRef.current = delay;
  }, []);

  const handleTriggerBlur = useCallback(() => {
    suppressFocusOpenRef.current = false;
  }, []);

  const handleTriggerPointerEnter = useCallback(
    (event: ReactPointerEvent<Element>) => {
      if (isMouseLikePointer(event.pointerType)) clearPointerClose();
    },
    [clearPointerClose],
  );

  const handleContentPointerEnter = handleTriggerPointerEnter;

  const handleContentBlur = useCallback(
    (event: FocusEvent<Element>) => {
      if (!openRef.current) return;
      const next = event.relatedTarget;
      // A null relatedTarget comes from clicking a non-focusable part of the
      // card (focus falls back to body) or the window losing focus; neither
      // means the user left the card.
      if (!(next instanceof Node)) return;
      const content = contentRef.current;
      const trigger = triggerRef.current;
      if (isInside(content, next) || isInside(trigger, next)) return;
      updateOpen(
        false,
        createEventDetails("trigger-focus", event.nativeEvent, trigger ?? undefined),
      );
    },
    [updateOpen],
  );

  const handleContentKeyDown = useCallback(
    (event: KeyboardEvent<Element>) => {
      if (event.key !== "Tab" || event.defaultPrevented || !openRef.current) return;
      const content = contentRef.current;
      if (!content) return;
      const items = getTabbableElements(content);
      const active = document.activeElement;

      const closeAndReturnFocus = () => {
        const changed = updateOpen(
          false,
          createEventDetails("trigger-focus", event.nativeEvent, triggerRef.current ?? undefined),
        );
        if (changed) event.preventDefault();
      };

      if (active === content) {
        // The popup itself takes focus when a non-focusable part of the card
        // is clicked (tabIndex -1). Tab then enters the first control; leaving
        // backward, or with no control to enter, closes and returns focus.
        if (items.length > 0 && !event.shiftKey) return;
        closeAndReturnFocus();
        return;
      }

      if (items.length === 0) {
        closeAndReturnFocus();
        return;
      }

      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      if (active === edge || !items.includes(active as HTMLElement)) {
        closeAndReturnFocus();
      }
    },
    [updateOpen],
  );

  const contextValue = useMemo<HoverCardContextValue>(
    () => ({
      open,
      contentId,
      triggerRef,
      contentRef,
      registerTrigger,
      registerContent,
      setCloseDelay,
      activate,
      openAndFocus,
      flushPendingFocus,
      handleTriggerBlur,
      handleTriggerPointerEnter,
      handleTriggerPointerLeave: schedulePointerClose,
      handleContentPointerEnter,
      handleContentPointerLeave: schedulePointerClose,
      handleContentBlur,
      handleContentKeyDown,
    }),
    [
      open,
      contentId,
      registerTrigger,
      registerContent,
      setCloseDelay,
      activate,
      openAndFocus,
      flushPendingFocus,
      handleTriggerBlur,
      handleTriggerPointerEnter,
      schedulePointerClose,
      handleContentPointerEnter,
      handleContentBlur,
      handleContentKeyDown,
    ],
  );

  return (
    <HoverCardContext.Provider value={contextValue}>
      <Primitive.Root
        open={open}
        onOpenChange={handleRootOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        actionsRef={actionsRef}
      >
        {children}
      </Primitive.Root>
    </HoverCardContext.Provider>
  );
}

export type HoverCardTriggerProps = ComponentProps<typeof Primitive.Trigger> & {
  /** Render the single child element instead of the default `<button>`. */
  asChild?: boolean;
};

type TriggerClickEvent = MouseEvent<HTMLAnchorElement>;
type TriggerKeyEvent = KeyboardEvent<HTMLAnchorElement>;
type TriggerFocusEvent = FocusEvent<HTMLAnchorElement>;
type TriggerPointerEvent = ReactPointerEvent<HTMLAnchorElement>;

/**
 * The control that opens the card. Renders `<button type="button">` by default
 * (Base UI's primitive defaults to a bare `<a>`), or the single child when
 * `asChild` is set. `delay` is the hover/focus open delay and `closeDelay` is
 * the pointer-leave close delay, both in milliseconds. Exposes `aria-expanded`
 * and, while open, `aria-controls` pointing at the card.
 */
const Trigger = forwardRef<HTMLButtonElement, HoverCardTriggerProps>(function Trigger(
  {
    asChild,
    children,
    className,
    delay = DEFAULT_OPEN_DELAY,
    closeDelay = DEFAULT_CLOSE_DELAY,
    onClick,
    onKeyDown,
    onBlur,
    onPointerEnter,
    onPointerLeave,
    ...props
  },
  ref,
) {
  const {
    open,
    contentId,
    registerTrigger,
    setCloseDelay,
    activate,
    openAndFocus,
    handleTriggerBlur,
    handleTriggerPointerEnter,
    handleTriggerPointerLeave,
  } = useHoverCardContext();

  useEffect(() => {
    setCloseDelay(closeDelay);
  }, [setCloseDelay, closeDelay]);

  const composedRef = useCallback(
    (node: HTMLAnchorElement | HTMLButtonElement | null) => {
      registerTrigger(node);
      const button = node as HTMLButtonElement | null;
      if (typeof ref === "function") ref(button);
      else if (ref) ref.current = button;
    },
    [registerTrigger, ref],
  );

  const render = asChildRender(asChild, children);

  const handleClick = (event: TriggerClickEvent) => {
    (onClick as ((event: TriggerClickEvent) => void) | undefined)?.(event);
    if (event.defaultPrevented) return;
    activate(event.nativeEvent);
  };

  const handleKeyDown = (event: TriggerKeyEvent) => {
    (onKeyDown as ((event: TriggerKeyEvent) => void) | undefined)?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openAndFocus(event.key === "ArrowDown" ? "first" : "last", event.nativeEvent);
      return;
    }
    if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
      if (event.repeat) return;
      event.preventDefault();
      activate(event.nativeEvent);
    }
  };

  const handleBlur = (event: TriggerFocusEvent) => {
    (onBlur as ((event: TriggerFocusEvent) => void) | undefined)?.(event);
    handleTriggerBlur();
  };

  const handlePointerEnter = (event: TriggerPointerEvent) => {
    (onPointerEnter as ((event: TriggerPointerEvent) => void) | undefined)?.(event);
    handleTriggerPointerEnter(event);
  };

  const handlePointerLeave = (event: TriggerPointerEvent) => {
    (onPointerLeave as ((event: TriggerPointerEvent) => void) | undefined)?.(event);
    handleTriggerPointerLeave(event);
  };

  const sharedProps = {
    ...props,
    className,
    "aria-expanded": open,
    "aria-controls": open ? contentId : undefined,
    onClick: handleClick,
    onKeyDown: handleKeyDown,
    onBlur: handleBlur,
    onPointerEnter: handlePointerEnter,
    onPointerLeave: handlePointerLeave,
  };

  if (render) {
    return (
      <Primitive.Trigger
        ref={composedRef}
        delay={delay}
        closeDelay={closeDelay}
        {...sharedProps}
        render={render}
      />
    );
  }

  return (
    <Primitive.Trigger
      ref={composedRef}
      delay={delay}
      closeDelay={closeDelay}
      {...sharedProps}
      render={<button type="button" />}
    >
      {children}
    </Primitive.Trigger>
  );
});

export type HoverCardContentProps = ComponentProps<typeof Primitive.Popup> & {
  /** Side of the trigger the card opens on. @default "bottom" */
  side?: ComponentProps<typeof Primitive.Positioner>["side"];
  /** Alignment along the chosen side. @default "center" */
  align?: ComponentProps<typeof Primitive.Positioner>["align"];
  /** Gap between the trigger and the card, in pixels. @default 8 */
  sideOffset?: number;
  /** Shift along the alignment axis, in pixels. @default 0 */
  alignOffset?: number;
  /** Distance kept from the viewport edge when the card flips or shifts, in pixels. @default 5 */
  collisionPadding?: number;
};

/**
 * The floating card: Portal + Positioner + Popup. It is a generic container
 * with no forced role, so the content owner supplies semantics such as a
 * radiogroup. Hover and focus opens do not move focus into the card; ArrowDown
 * and ArrowUp move focus to the first or last tabbable control when the content
 * has one. Motion animates only `opacity` and `scale` with the state-change
 * token and is disabled under `prefers-reduced-motion: reduce`.
 */
const Content = forwardRef<HTMLDivElement, HoverCardContentProps>(function Content(
  {
    className,
    children,
    side = "bottom",
    align = "center",
    sideOffset = DEFAULT_SIDE_OFFSET,
    alignOffset,
    collisionPadding,
    onPointerEnter,
    onPointerLeave,
    onBlur,
    onKeyDown,
    ...props
  },
  ref,
) {
  const {
    contentId,
    registerContent,
    handleContentPointerEnter,
    handleContentPointerLeave,
    handleContentBlur,
    handleContentKeyDown,
  } = useHoverCardContext();

  const composedRef = useCallback(
    (node: HTMLDivElement | null) => {
      registerContent(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [registerContent, ref],
  );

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
          ref={composedRef}
          data-hover-card=""
          tabIndex={-1}
          {...props}
          id={contentId}
          className={cn(
            "min-w-44 max-w-[min(20rem,calc(100vw-1rem))] rounded-lg border border-border-default bg-surface-default p-1 shadow-overlay outline-none",
            "origin-[var(--transform-origin)] scale-100 opacity-100 transition-[opacity,scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[starting-style]:opacity-100",
            "motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[ending-style]:opacity-100",
            className as string,
          )}
          onPointerEnter={(event) => {
            onPointerEnter?.(event);
            handleContentPointerEnter(event);
          }}
          onPointerLeave={(event) => {
            onPointerLeave?.(event);
            handleContentPointerLeave(event);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            handleContentBlur(event);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            handleContentKeyDown(event);
          }}
        >
          {children}
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
});

type HoverCardComponent = typeof Root & {
  Trigger: typeof Trigger;
  Content: typeof Content;
};

/**
 * A hover- and focus-triggered card for short, interactive content. Hover or
 * focus opens it after `delay`; click or tap opens it too, and activating the
 * trigger while open moves focus into the card instead of closing it.
 */
export const HoverCard: HoverCardComponent = Object.assign(Root, {
  Trigger,
  Content,
});

export { Content as HoverCardContent, Root as HoverCardRoot, Trigger as HoverCardTrigger };
