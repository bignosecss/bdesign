"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "../../lib/cn";
import { Input } from "../Input/Input";

const DEFAULT_COLLAPSED_WIDTH = 56;
const DEFAULT_MIN_WIDTH = 176;
const DEFAULT_MAX_WIDTH = 360;
const DEFAULT_WIDTH = 272;

const LIST_TRANSITION =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function SidebarResizeHandle({
  width,
  minWidth,
  maxWidth,
  defaultWidth,
  label,
  onWidthChange,
  onWidthCommit,
}: {
  width: number;
  minWidth: number;
  maxWidth: number;
  defaultWidth: number;
  label: string;
  onWidthChange: (width: number) => void;
  onWidthCommit?: (width: number) => void;
}) {
  const handleRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; startWidth: number } | null>(null);
  const widthRef = useRef(width);
  widthRef.current = width;
  const [resizing, setResizing] = useState(false);
  const snapTimerRef = useRef<number | undefined>(undefined);

  // Resize updates the edge directly; only expand/collapse animates it.
  const snapEdge = () => {
    document.body.classList.add("bd-sidebar-resizing");
    window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => {
      if (!dragRef.current) document.body.classList.remove("bd-sidebar-resizing");
    }, 80);
  };

  const trackPointer = (clientY: number) => {
    const node = handleRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.height <= 0) return;
    const percent = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    node.style.setProperty("--bd-sidebar-highlight-y", `${percent}%`);
  };

  const commit = (next: number) => {
    onWidthCommit?.(next);
  };

  useEffect(() => {
    if (!resizing) return;
    window.clearTimeout(snapTimerRef.current);
    document.body.classList.add("bd-sidebar-resizing");
    return () => {
      document.body.classList.remove("bd-sidebar-resizing");
    };
  }, [resizing]);

  useEffect(
    () => () => {
      window.clearTimeout(snapTimerRef.current);
      document.body.classList.remove("bd-sidebar-resizing");
    },
    [],
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startWidth: width,
    };
    snapEdge();
    setResizing(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    trackPointer(event.clientY);
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const next = clamp(drag.startWidth + event.clientX - drag.startX, minWidth, maxWidth);
    widthRef.current = next;
    onWidthChange(next);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setResizing(false);
    commit(widthRef.current);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 32 : 16;
    let next: number | null = null;
    if (event.key === "ArrowLeft") next = width - step;
    if (event.key === "ArrowRight") next = width + step;
    if (event.key === "Home") next = minWidth;
    if (event.key === "End") next = maxWidth;
    if (next === null) return;
    event.preventDefault();
    const clamped = clamp(next, minWidth, maxWidth);
    widthRef.current = clamped;
    snapEdge();
    onWidthChange(clamped);
    commit(clamped);
  };

  return (
    <div
      ref={handleRef}
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      aria-valuenow={width}
      tabIndex={0}
      data-part="sidebar-resize"
      data-resizing={resizing ? "true" : "false"}
      className="bd-sidebar-resize hidden md:block"
      onPointerDown={handlePointerDown}
      onPointerEnter={(event) => trackPointer(event.clientY)}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onDoubleClick={() => {
        const reset = clamp(defaultWidth, minWidth, maxWidth);
        widthRef.current = reset;
        snapEdge();
        onWidthChange(reset);
        commit(reset);
      }}
      onKeyDown={handleKeyDown}
    />
  );
}

export type SidebarProps = Omit<ComponentProps<"div">, "children"> & {
  /** Whether the expanded panel is open; controlled. */
  open: boolean;
  /** Current expanded sidebar width in pixels; controlled. */
  width: number;
  /** Width of the collapsed icon rail. Defaults to 56px. */
  collapsedWidth?: number;
  /** Minimum width reached by pointer and keyboard resizing. Defaults to 176px. */
  minWidth?: number;
  /** Maximum width reached by pointer and keyboard resizing. Defaults to 360px. */
  maxWidth?: number;
  /** Width restored by double-clicking the resize handle. Defaults to 272px. */
  defaultWidth?: number;
  /** Called on every resize step; the resize handle renders when provided with resizeLabel. */
  onWidthChange?: (width: number) => void;
  /** Called when a drag finishes or a keyboard resize commits. */
  onWidthCommit?: (width: number) => void;
  /** Accessible name of the resize separator. Required to show the resize handle. */
  resizeLabel?: string;
  /** Expanded panel content, usually a SidebarPanel composition. */
  panel: ReactNode;
  /** Collapsed rail content, usually a SidebarRail composition. */
  rail?: ReactNode;
  /** Main content shown beside the sidebar. */
  children: ReactNode;
  /** Extra classes merged onto the main content wrapper. */
  mainClassName?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * Overlay sidebar layout root: clips the expanded panel as it collapses, crossfades
 * between panel and icon rail, exposes resize handle/edge line, and shifts main
 * content by the current edge. Width and open state are controlled so apps own
 * persistence and FLIP focus choreography.
 */
export function Sidebar({
  open,
  width,
  collapsedWidth = DEFAULT_COLLAPSED_WIDTH,
  minWidth = DEFAULT_MIN_WIDTH,
  maxWidth = DEFAULT_MAX_WIDTH,
  defaultWidth = DEFAULT_WIDTH,
  onWidthChange,
  onWidthCommit,
  resizeLabel,
  panel,
  rail,
  children,
  className,
  mainClassName,
  style,
  ref,
  ...props
}: SidebarProps) {
  const edge = open ? width : collapsedWidth;
  const rootStyle = {
    "--bd-sidebar-edge": `${edge}px`,
    "--bd-sidebar-offset": `${edge}px`,
    "--bd-sidebar-collapsed-width": `${collapsedWidth}px`,
    ...style,
  } as CSSProperties;
  const resizable = Boolean(open && resizeLabel && onWidthChange);

  return (
    <div
      ref={ref}
      data-part="sidebar"
      data-sidebar-open={open ? "true" : "false"}
      style={rootStyle}
      className={cn(
        "bd-sidebar-layout relative flex h-dvh w-full overflow-hidden bg-surface-page text-content-primary",
        className,
      )}
      {...props}
    >
      <aside
        className="bd-sidebar-shell bd-sidebar-surface absolute inset-y-0 left-0 z-20 hidden md:block"
        style={{ width }}
      >
        <div
          data-sidebar-panel=""
          data-open={open ? "true" : "false"}
          aria-hidden={!open}
          inert={!open}
          className="bd-sidebar-panel absolute inset-y-0 left-0"
        >
          {panel}
        </div>
        {rail ? (
          <div
            data-sidebar-rail=""
            aria-hidden={open}
            inert={open}
            className="bd-sidebar-rail absolute inset-y-0 left-0"
          >
            {rail}
          </div>
        ) : null}
      </aside>
      <div data-sidebar-edge="" aria-hidden="true" className="bd-sidebar-edge hidden md:block" />
      {resizable ? (
        <SidebarResizeHandle
          width={width}
          minWidth={minWidth}
          maxWidth={maxWidth}
          defaultWidth={defaultWidth}
          label={resizeLabel as string}
          onWidthChange={onWidthChange as (width: number) => void}
          onWidthCommit={onWidthCommit}
        />
      ) : null}
      <div
        data-sidebar-main=""
        className={cn(
          "bd-sidebar-main relative flex min-h-0 min-w-0 flex-1 flex-col",
          mainClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export type SidebarPanelProps = ComponentProps<"div">;

/** Expanded sidebar surface; also used inside a mobile navigation dialog. */
export function SidebarPanel({ className, children, ...props }: SidebarPanelProps) {
  return (
    <div
      data-part="sidebar-panel"
      className={cn(
        "bd-sidebar-surface flex h-full min-h-0 w-full flex-col text-content-primary",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export type SidebarHeaderProps = ComponentProps<"div">;

export function SidebarHeader({ className, children, ...props }: SidebarHeaderProps) {
  return (
    <div
      data-part="sidebar-header"
      className={cn("flex h-14 shrink-0 items-center gap-2 px-3", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export type SidebarListProps = Omit<ComponentProps<"nav">, "aria-label"> & {
  /** Accessible name for the navigation region. Required. */
  label: string;
};

/** Scrollable list region with a scroll-driven top/bottom edge fade. */
export function SidebarList({ label, className, children, ...props }: SidebarListProps) {
  return (
    <nav
      aria-label={label}
      data-part="sidebar-list"
      className={cn("bd-sidebar-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-2", className)}
      {...props}
    >
      {children}
    </nav>
  );
}

export type SidebarFooterProps = ComponentProps<"div">;

export function SidebarFooter({ className, children, ...props }: SidebarFooterProps) {
  return (
    <div data-part="sidebar-footer" className={cn("px-3 pb-2 pt-1", className)} {...props}>
      {children}
    </div>
  );
}

export type SidebarRailProps = ComponentProps<"div">;

/** Inner layout for the collapsed icon rail. */
export function SidebarRail({ className, children, ...props }: SidebarRailProps) {
  return (
    <div
      data-part="sidebar-rail-content"
      className={cn(
        "flex h-full w-full flex-col items-center justify-between pb-2 pt-2",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export type SidebarItemProps = Omit<ComponentProps<"li">, "onSelect" | "title"> & {
  /** Stable item identifier exposed as `data-sidebar-item-id` on the row button. */
  itemId: string;
  /** Visible row label. */
  title: string;
  /** Marks the current conversation. */
  active?: boolean;
  /** Called when the row is activated. */
  onSelect?: () => void;
  /** Rendered in the hover/focus action layer at the trailing edge. */
  actions?: ReactNode;
  /** Enables double-click and F2 to request inline rename. */
  onStartRename?: () => void;
  /** Controlled edit mode; renders a borderless input in the same row geometry. */
  editing?: boolean;
  /** Called with the trimmed title on Enter or blur when the value is non-empty. */
  onRename?: (title: string) => void;
  /** Called on Escape or when commit input is empty; parent should leave editing. */
  onCancelRename?: () => void;
  /** Accessible name of the inline rename input. Defaults to the current title. */
  renameLabel?: string;
  /** Placeholder shown while renaming. */
  renamePlaceholder?: string;
};

/**
 * One conversation row: active surface, navigation ink, fading title with a
 * hover/focus marquee for long names, overlaid actions slot, double-click/F2
 * inline rename, and internal focus restoration after keyboard rename exits.
 */
export function SidebarItem({
  itemId,
  title,
  active = false,
  onSelect,
  actions,
  onStartRename,
  editing = false,
  onRename,
  onCancelRename,
  renameLabel,
  renamePlaceholder,
  className,
  ...props
}: SidebarItemProps) {
  const [marquee, setMarquee] = useState({ overflowing: false, width: 0 });
  const [draft, setDraft] = useState(title);
  const titleRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wasEditingRef = useRef(false);
  const restoreFocusRef = useRef(false);
  const skipBlurRef = useRef(false);

  useEffect(() => {
    const container = titleRef.current;
    const content = contentRef.current;
    if (!container || !content) return;
    const measure = () => {
      const nextWidth = Math.ceil(content.getBoundingClientRect().width);
      const overflowing = nextWidth > container.clientWidth + 1;
      setMarquee((current) =>
        current.overflowing === overflowing && current.width === nextWidth
          ? current
          : { overflowing, width: nextWidth },
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(content);
    return () => observer.disconnect();
  }, [title]);

  useEffect(() => {
    if (editing) {
      setDraft(title);
      skipBlurRef.current = false;
      wasEditingRef.current = true;
      const frame = requestAnimationFrame(() => {
        const input = inputRef.current;
        if (!input) return;
        input.focus({ preventScroll: true });
        input.select();
      });
      return () => cancelAnimationFrame(frame);
    }
    if (wasEditingRef.current) {
      wasEditingRef.current = false;
      const shouldRestore = restoreFocusRef.current;
      restoreFocusRef.current = false;
      skipBlurRef.current = false;
      if (!shouldRestore) return;
      const frame = requestAnimationFrame(() => {
        buttonRef.current?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [editing, title]);

  const commitRename = (restoreFocus: boolean) => {
    const next = draft.trim();
    if (!next) {
      onCancelRename?.();
      return;
    }
    restoreFocusRef.current = restoreFocus;
    onRename?.(next);
  };

  const marqueeDistance = marquee.width + 32;
  const trackStyle = marquee.overflowing
    ? ({
        "--bd-sidebar-marquee-distance": `${marqueeDistance}px`,
        "--bd-sidebar-marquee-duration": `${Math.max(3, marqueeDistance / 40)}s`,
      } as CSSProperties)
    : undefined;

  if (editing) {
    return (
      <li
        data-part="sidebar-item"
        data-sidebar-item-editing="true"
        className={cn("flex min-w-0 items-center rounded-md bg-surface-raised", className)}
        {...props}
      >
        <Input
          ref={inputRef}
          size="md"
          aria-label={renameLabel ?? title}
          placeholder={renamePlaceholder}
          value={draft}
          className="h-10 w-full border-0 bg-transparent px-3 text-body-md text-content-primary focus-visible:-outline-offset-2"
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => {
            if (skipBlurRef.current) {
              skipBlurRef.current = false;
              return;
            }
            commitRename(false);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape") {
              event.preventDefault();
              skipBlurRef.current = true;
              restoreFocusRef.current = true;
              onCancelRename?.();
              return;
            }
            if (event.key === "Enter") {
              event.preventDefault();
              commitRename(true);
            }
          }}
        />
      </li>
    );
  }

  const canRename = Boolean(onStartRename);

  return (
    <li
      data-part="sidebar-item"
      className={cn(
        "group relative flex min-w-0 items-center rounded-md",
        LIST_TRANSITION,
        active ? "bg-surface-raised" : "hover:bg-surface-raised focus-within:bg-surface-raised",
        className,
      )}
      {...props}
    >
      <button
        ref={buttonRef}
        type="button"
        data-shape="surface"
        data-sidebar-item-button=""
        data-sidebar-item-id={itemId}
        aria-current={active ? "page" : undefined}
        aria-keyshortcuts={canRename ? "F2" : undefined}
        onClick={onSelect}
        onDoubleClick={
          canRename
            ? (event) => {
                event.preventDefault();
                onStartRename?.();
              }
            : undefined
        }
        onKeyDown={
          canRename
            ? (event) => {
                if (event.key !== "F2") return;
                event.preventDefault();
                onStartRename?.();
              }
            : undefined
        }
        className={cn(
          "flex min-h-10 min-w-0 flex-1 items-center rounded-md px-3 text-left outline-none select-none",
          LIST_TRANSITION,
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        )}
      >
        <span
          ref={titleRef}
          className={cn(
            "bd-sidebar-item-title min-w-0 flex-1 text-body-md",
            LIST_TRANSITION,
            active
              ? "text-content-primary"
              : "text-content-navigation group-hover:text-content-primary group-focus-within:text-content-primary",
          )}
        >
          <span
            className="bd-sidebar-item-title-track"
            data-overflowing={marquee.overflowing ? "true" : "false"}
            style={trackStyle}
          >
            <span ref={contentRef}>{title}</span>
            {marquee.overflowing ? <span aria-hidden="true">{title}</span> : null}
          </span>
        </span>
      </button>
      {actions ? (
        <div className="bd-sidebar-item-actions pointer-events-none absolute top-1/2 right-1 z-10 flex -translate-y-1/2 items-center opacity-0 transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100 pointer-coarse:pointer-events-auto pointer-coarse:opacity-100 motion-reduce:transition-none">
          {actions}
        </div>
      ) : null}
    </li>
  );
}
