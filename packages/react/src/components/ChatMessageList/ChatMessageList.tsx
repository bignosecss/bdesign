"use client";

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";
import { assignRef, usePrefersReducedMotion } from "../../lib/chat-shared";
import { Button } from "../Button/Button";

export type ChatMessageListProps = HTMLAttributes<HTMLDivElement> & {
  /** Accessible name for the scroll region. Required. */
  label: string;
  /** Follow the newest message until the user scrolls away. */
  stickToBottom?: boolean;
  /** Label of the button that returns to the newest message. */
  jumpLabel?: string;
  children?: ReactNode;
};

const STICK_THRESHOLD_PX = 40;

/**
 * A focusable scroll region for messages. The native scrollbar is preserved;
 * when `stickToBottom` is on, a "Jump to latest" button appears after the user
 * scrolls up and disappears once they return to the bottom.
 */
export const ChatMessageList = forwardRef<HTMLDivElement, ChatMessageListProps>(
  function ChatMessageList(
    { label, stickToBottom = false, jumpLabel = "Jump to latest", className, children, ...props },
    ref,
  ) {
    const innerRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const stickRef = useRef(stickToBottom);
    const [canJump, setCanJump] = useState(false);
    const reducedMotion = usePrefersReducedMotion();

    useEffect(() => {
      stickRef.current = stickToBottom;
      if (!stickToBottom) setCanJump(false);
    }, [stickToBottom]);

    // Runs after every render so appended messages keep the view pinned.
    useEffect(() => {
      const node = scrollRef.current;
      if (!node || !stickToBottom || !stickRef.current) return;
      node.scrollTop = node.scrollHeight;
    });

    const handleScroll = () => {
      const node = scrollRef.current;
      if (!node) return;
      const distance = node.scrollHeight - node.scrollTop - node.clientHeight;
      if (distance <= STICK_THRESHOLD_PX) {
        stickRef.current = true;
        setCanJump(false);
      } else {
        stickRef.current = false;
        setCanJump(true);
      }
    };

    const jumpToLatest = () => {
      const node = scrollRef.current;
      if (!node) return;
      stickRef.current = true;
      setCanJump(false);
      node.scrollTo({
        top: node.scrollHeight,
        behavior: reducedMotion ? "auto" : "smooth",
      });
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
            if (event.deltaY < 0) stickRef.current = false;
          }}
          onTouchMove={() => {
            stickRef.current = false;
          }}
          className="min-h-0 flex-1 overflow-y-auto p-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring"
        >
          <div className={cn("flex flex-col gap-3", stickToBottom && "pb-12")}>{children}</div>
        </div>
        {stickToBottom ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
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
  },
);
