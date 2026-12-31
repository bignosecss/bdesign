"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { assignRef, usePrefersReducedMotion } from "../../lib/chat-shared";
import { Button } from "../Button/Button";

export type MessageScrollerProps = ComponentProps<"div"> & {
  /** Accessible name for the scroll region. Required. */
  label: string;
  /** Follow the newest message until the user scrolls away. */
  stickToBottom?: boolean;
  /** Label of the button that returns to the newest message. */
  jumpLabel?: string;
  /** Messages rendered inside the scroll region. */
  children?: ReactNode;
};

const STICK_THRESHOLD_PX = 40;

/**
 * A focusable scroll region for messages. The native scrollbar is preserved;
 * when `stickToBottom` is on, a "Jump to latest" button appears after the user
 * scrolls up and disappears once they return to the bottom.
 */
export function MessageScroller({
  label,
  stickToBottom = false,
  jumpLabel = "Jump to latest",
  className,
  children,
  ref,
  ...props
}: MessageScrollerProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(stickToBottom);
  // True while a smooth jump is travelling to the bottom: the post-render sticky
  // effect must not snap scrollTop and cancel the smooth scroll, and intermediate
  // scroll events must not re-arm the Jump to latest button.
  const jumpingRef = useRef(false);
  // Last observed scrollTop; any upward movement inside the bottom threshold
  // means the reader (or a programmatic rail jump) left the bottom, so stickiness
  // must break instead of snapping back on the next render.
  const lastScrollTopRef = useRef(0);
  const jumpCleanupRef = useRef<(() => void) | null>(null);
  const [canJump, setCanJump] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => () => jumpCleanupRef.current?.(), []);

  useEffect(() => {
    stickRef.current = stickToBottom;
    if (!stickToBottom) setCanJump(false);
  }, [stickToBottom]);

  // Runs after every render so appended messages keep the view pinned.
  useEffect(() => {
    const node = scrollRef.current;
    if (!node || !stickToBottom || !stickRef.current || jumpingRef.current) return;
    node.scrollTop = node.scrollHeight;
    lastScrollTopRef.current = node.scrollTop;
  });

  // Layout can also change without a render: async content (math, diagrams),
  // font loading or the composer's measured inset moving the content padding.
  // Re-pin when either the content or the viewport box resizes while stuck.
  useEffect(() => {
    const node = scrollRef.current;
    const content = contentRef.current;
    if (!stickToBottom || !node || !content || typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(() => {
      if (!stickRef.current || jumpingRef.current) return;
      node.scrollTop = node.scrollHeight;
      lastScrollTopRef.current = node.scrollTop;
    });
    observer.observe(content, { box: "border-box" });
    observer.observe(node, { box: "border-box" });
    return () => observer.disconnect();
  }, [stickToBottom]);

  const handleScroll = () => {
    const node = scrollRef.current;
    if (!node) return;
    const top = node.scrollTop;
    const movedUp = top < lastScrollTopRef.current - 1;
    lastScrollTopRef.current = top;
    const distance = node.scrollHeight - top - node.clientHeight;
    if (movedUp && !jumpingRef.current) {
      stickRef.current = false;
      setCanJump(distance > STICK_THRESHOLD_PX);
      return;
    }
    if (distance <= STICK_THRESHOLD_PX) {
      jumpingRef.current = false;
      stickRef.current = true;
      setCanJump(false);
    } else if (!jumpingRef.current) {
      stickRef.current = false;
      setCanJump(true);
    }
  };

  const stopJump = () => {
    jumpCleanupRef.current?.();
    jumpCleanupRef.current = null;
    jumpingRef.current = false;
    stickRef.current = false;
  };

  const jumpToLatest = () => {
    const node = scrollRef.current;
    if (!node) return;
    jumpCleanupRef.current?.();
    jumpCleanupRef.current = null;
    stickRef.current = true;
    setCanJump(false);

    if (reducedMotion) {
      jumpingRef.current = false;
      node.scrollTo({ top: node.scrollHeight, behavior: "auto" });
      return;
    }

    jumpingRef.current = true;
    const result = node.scrollTo({ top: node.scrollHeight, behavior: "smooth" }) as unknown;
    const finish = () => {
      jumpCleanupRef.current?.();
      jumpCleanupRef.current = null;
      if (!jumpingRef.current) return;
      jumpingRef.current = false;
      stickRef.current = true;
      setCanJump(false);
      const current = scrollRef.current;
      if (current) current.scrollTop = current.scrollHeight;
    };

    if (result instanceof Promise) {
      void result.then(finish);
      return;
    }
    if (typeof node.addEventListener !== "function") {
      jumpingRef.current = false;
      return;
    }

    let idle: ReturnType<typeof setTimeout> | undefined;
    const cleanup = () => {
      if (idle) clearTimeout(idle);
      node.removeEventListener("scrollend", done);
      node.removeEventListener("scroll", onScroll);
    };
    const done = () => {
      cleanup();
      finish();
    };
    const onScroll = () => {
      if (idle) clearTimeout(idle);
      idle = setTimeout(done, 100);
    };
    jumpCleanupRef.current = cleanup;
    node.addEventListener("scrollend", done, { once: true });
    node.addEventListener("scroll", onScroll, { passive: true });
    idle = setTimeout(done, 100);
  };

  return (
    <div
      ref={(node) => {
        innerRef.current = node;
        assignRef(ref, node);
      }}
      className={cn("relative flex min-h-0 flex-col", className)}
      {...props}
    >
      <div
        ref={scrollRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        onScroll={handleScroll}
        onWheel={(event) => {
          if (event.deltaY < 0) stopJump();
        }}
        onTouchMove={stopJump}
        className="min-h-0 flex-1 overflow-y-auto p-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring"
      >
        <div ref={contentRef} className="flex flex-col gap-3 pb-[var(--chat-composer-inset,0px)]">
          {children}
        </div>
      </div>
      {stickToBottom ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-[calc(var(--chat-composer-inset,0px)+0.5rem)] flex justify-center">
          <Button
            variant="outlined"
            size="sm"
            inert={!canJump}
            onClick={jumpToLatest}
            className={cn(
              "pointer-events-auto transition-[opacity,translate] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
              canJump ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
            )}
          >
            {jumpLabel} <span aria-hidden="true">↓</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
