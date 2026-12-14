"use client";

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { cn } from "../../lib/cn";

export type ChatMessageRailItem = {
  id: string;
  user: string;
  assistant?: string;
};

export type ChatMessageRailProps = Omit<HTMLAttributes<HTMLDivElement>, "aria-label"> & {
  items: ChatMessageRailItem[];
  /** Accessible name for the rail group. The button name is derived per message. */
  label: string;
  /** Message currently in view. Used for the active tick and the first keyboard preview. */
  activeIndex?: number;
  /** Controlled preview index. Omit to let the rail manage preview state itself. */
  previewIndex?: number | null;
  onPreviewIndexChange?: (index: number | null) => void;
  onJump: (item: ChatMessageRailItem, index: number) => void;
};

const SCALE_CLASSES = ["scale-x-100", "scale-x-[0.667]", "scale-x-[0.417]"] as const;

function scaleClassFor(distance: number | null) {
  if (distance === null) return "scale-x-[0.333]";
  if (distance === 1) return SCALE_CLASSES[1];
  if (distance === 2) return SCALE_CLASSES[2];
  return distance >= 3 ? "scale-x-[0.333]" : SCALE_CLASSES[0];
}

function indexAtPointer(clientY: number, node: HTMLElement, itemCount: number) {
  if (itemCount <= 1) return 0;
  const rect = node.getBoundingClientRect();
  if (rect.height <= 0) return 0;
  const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
  return Math.min(itemCount - 1, Math.round(ratio * (itemCount - 1)));
}

/**
 * A minimap for long conversations. User messages map to tick positions on a
 * 72px rail, grouping into shared positions when the centered strip runs out
 * of room. The pointer or keyboard chooses the nearest message and an overlay
 * card previews that turn. The rail is one native button, so Tab reaches it
 * and assistive technology gets a single, message-specific action name.
 */
export const ChatMessageRail = forwardRef<HTMLDivElement, ChatMessageRailProps>(
  function ChatMessageRail(
    { items, label, activeIndex, previewIndex, onPreviewIndexChange, onJump, className, ...props },
    ref,
  ) {
    const stripRef = useRef<HTMLDivElement>(null);
    const lastPositionRef = useRef(0);
    const [uncontrolledPreview, setUncontrolledPreview] = useState<number | null>(null);
    const [stripHeight, setStripHeight] = useState(0);

    const controlled = previewIndex !== undefined;
    const preview = controlled ? (previewIndex ?? null) : uncontrolledPreview;
    const active =
      activeIndex !== undefined && activeIndex >= 0 && activeIndex < items.length
        ? activeIndex
        : null;
    const currentPreview =
      preview !== null && preview >= 0 && preview < items.length ? preview : null;

    if (currentPreview !== null) lastPositionRef.current = currentPreview;

    const setPreview = (next: number | null) => {
      if (!controlled) setUncontrolledPreview(next);
      onPreviewIndexChange?.(next);
    };

    useEffect(() => {
      const node = stripRef.current;
      if (!node) return;

      const updateHeight = (height: number) => {
        if (Number.isFinite(height) && height > 0) setStripHeight(height);
      };

      updateHeight(node.getBoundingClientRect().height);

      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) updateHeight(entry.contentRect.height);
      });
      observer.observe(node);
      return () => observer.disconnect();
    }, []);

    if (items.length < 2) return null;

    const jumpTo = (index: number | null) => {
      if (index === null) return;
      const item = items[index];
      if (!item) return;
      onJump(item, index);
      setPreview(null);
    };

    const movePreview = (delta: number) => {
      const base = currentPreview ?? active ?? 0;
      setPreview(Math.max(0, Math.min(items.length - 1, base + delta)));
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        movePreview(1);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        movePreview(-1);
        return;
      }
      if (event.key === "Home") {
        event.preventDefault();
        setPreview(0);
        return;
      }
      if (event.key === "End") {
        event.preventDefault();
        setPreview(items.length - 1);
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        jumpTo(currentPreview ?? active ?? 0);
        return;
      }
      if (event.key === "Escape" && currentPreview !== null) {
        event.preventDefault();
        event.stopPropagation();
        setPreview(null);
      }
    };

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (event.detail === 0) {
        jumpTo(currentPreview ?? active ?? 0);
        return;
      }
      const index = indexAtPointer(event.clientY, event.currentTarget, items.length);
      jumpTo(index);
      event.currentTarget.blur();
    };

    const labelText = items[currentPreview ?? active ?? 0]?.user ?? "User message";
    const positionIndex = Math.min(currentPreview ?? lastPositionRef.current, items.length - 1);
    // Content follows the card's position, not the active message, so the
    // closing fade never swaps to different text mid-transition.
    const previewItem = items[positionIndex];
    const open = currentPreview !== null;
    const stripCount =
      stripHeight > 0
        ? Math.min(items.length, Math.max(2, Math.floor(stripHeight / 5) + 1))
        : items.length;
    const groupIndexFor = (itemIndex: number) =>
      stripCount >= items.length
        ? itemIndex
        : Math.round((itemIndex / (items.length - 1)) * (stripCount - 1));
    const tickGroups: Array<Array<{ item: ChatMessageRailItem; index: number }>> = Array.from(
      { length: stripCount },
      () => [],
    );
    items.forEach((item, index) => {
      tickGroups[groupIndexFor(index)]?.push({ item, index });
    });
    const hoveredGroup = currentPreview === null ? null : groupIndexFor(currentPreview);
    const positionGroup = groupIndexFor(positionIndex);
    const positionPercent = (positionGroup / (stripCount - 1)) * 100;
    const stripHeightCss = `min(${Math.max(1, (items.length - 1) * 8)}px, max(4rem, calc(100% - 14.75rem)))`;

    return (
      <div
        ref={ref}
        role="group"
        aria-label={label}
        data-chat-message-rail-group=""
        className={cn(
          "pointer-events-none absolute inset-y-0 start-0 z-40 w-[72px] select-none [@media(pointer:coarse)]:hidden",
          className,
        )}
        {...props}
      >
        <div
          ref={stripRef}
          data-chat-message-rail-strip=""
          style={{ height: stripHeightCss }}
          className="absolute top-1/2 start-8 w-10 -translate-y-1/2"
        >
          <button
            type="button"
            aria-label={`Jump to message: ${labelText}`}
            data-chat-message-rail=""
            className={cn(
              "pointer-events-auto absolute inset-y-0 start-0 w-full cursor-pointer border-0 bg-transparent p-0 font-sans",
              "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring",
            )}
            onBlur={() => setPreview(null)}
            onClick={handleClick}
            onFocus={() => {
              if (currentPreview === null) setPreview(active ?? 0);
            }}
            onKeyDown={handleKeyDown}
            onMouseDown={(event) => event.preventDefault()}
            onMouseLeave={() => setPreview(null)}
            onMouseMove={(event) => {
              if (event.buttons !== 0) return;
              setPreview(indexAtPointer(event.clientY, event.currentTarget, items.length));
            }}
          >
            {tickGroups.map((group, groupIndex) => {
              const distance = hoveredGroup === null ? null : Math.abs(groupIndex - hoveredGroup);
              const isActive = group.some((entry) => entry.index === active);
              const isNear = distance === 0;
              return (
                <span
                  key={group[0]?.item.id ?? groupIndex}
                  aria-hidden="true"
                  data-chat-message-rail-tick=""
                  data-active={isActive ? "true" : "false"}
                  data-near={isNear ? "true" : "false"}
                  data-group-size={group.length}
                  style={{ top: `${(groupIndex / (stripCount - 1)) * 100}%` }}
                  className={cn(
                    "pointer-events-none absolute start-0 h-0.5 w-6 origin-left -translate-y-1/2 rounded-full rtl:origin-right",
                    isNear ? "bg-content-secondary/60" : "bg-content-secondary/30",
                    "transition-[scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
                    scaleClassFor(distance),
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-0 rounded-full bg-content-primary transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  />
                </span>
              );
            })}
          </button>

          <div
            aria-hidden="true"
            data-chat-message-rail-preview-position=""
            style={{ top: `${positionPercent}%` }}
            className="pointer-events-none absolute start-8 w-80 -translate-y-1/2 transition-none"
          >
            <div
              data-chat-message-rail-preview=""
              data-state={open ? "open" : "closed"}
              className={cn(
                "block origin-left rounded-xl border border-border-strong bg-surface-default/90 p-3 text-start text-content-primary shadow-overlay backdrop-blur-md rtl:origin-right",
                "transition-[opacity,scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
                open ? "scale-100 opacity-100" : "scale-95 opacity-0",
                "motion-reduce:scale-100",
              )}
            >
              <span className="block max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-body-md font-medium leading-5">
                {previewItem?.user ?? "User message"}
              </span>
              {previewItem?.assistant ? (
                <span className="mt-1 line-clamp-3 max-h-[60px] overflow-hidden text-body-md leading-5 text-content-secondary">
                  {previewItem.assistant}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  },
);
