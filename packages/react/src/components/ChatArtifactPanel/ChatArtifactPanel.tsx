"use client";

import { forwardRef, useCallback, useImperativeHandle, useRef, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { cn } from "../../lib/cn";
import { usePrefersReducedMotion } from "../../lib/chat-shared";

export type ChatArtifactPanelHandle = {
  /** Open or close the panel inside a scoped View Transition when supported. */
  requestOpen: (open: boolean, options?: { focus?: boolean }) => void;
};

export type ChatArtifactPanelProps = {
  /** Whether the artifact panel is open. */
  open: boolean;
  /** Called with the requested open state. */
  onOpenChange: (open: boolean) => void;
  /** Accessible name for the artifact region. Required. */
  label: string;
  /** Content rendered inside the artifact panel. */
  panel: ReactNode;
  /** Main conversation column shown beside or under the panel. */
  children: ReactNode;
  /** Layout mode; push narrows the main column and overlay covers it. Defaults to "push". */
  mode?: "push" | "overlay";
  /** Extra classes merged onto the panel container. */
  className?: string;
};

type ScopedViewTransition = (callback: () => void) => {
  ready: Promise<void>;
  finished: Promise<void>;
};

type ScopedViewTransitionElement = Element & {
  startViewTransition?: ScopedViewTransition;
};

const PANEL_MODE_CLASSES: Record<NonNullable<ChatArtifactPanelProps["mode"]>, string> = {
  push: "",
  overlay: "",
};

/**
 * Pushes the conversation narrower and slides an artifact panel in from the
 * right. The reflow is a scoped View Transition when the browser supports it;
 * older browsers update instantly. The panel itself always moves with
 * `translate` using the panel token, and closed content is inert.
 */
export const ChatArtifactPanel = forwardRef<ChatArtifactPanelHandle, ChatArtifactPanelProps>(
  function ChatArtifactPanel(
    { open, onOpenChange, label, panel, children, mode = "push", className },
    ref,
  ) {
    const chatRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const reducedMotion = usePrefersReducedMotion();

    const requestOpen = useCallback(
      (next: boolean, options?: { focus?: boolean }) => {
        if (next === open) return;

        const update = () => onOpenChange(next);
        const moveFocus = () => {
          if (!options?.focus) return;
          const target = next ? panelRef.current : chatRef.current;
          target?.focus({ preventScroll: true });
        };

        const scope = chatRef.current as ScopedViewTransitionElement;
        const startViewTransition = scope?.startViewTransition;

        if (typeof startViewTransition !== "function" || reducedMotion) {
          flushSync(update);
          moveFocus();
          return;
        }

        try {
          const transition = startViewTransition.call(scope, () => {
            flushSync(update);
          });
          transition.ready.catch(() => {});
          transition.finished.finally(moveFocus).catch(() => {});
        } catch {
          flushSync(update);
          moveFocus();
        }
      },
      [open, onOpenChange, reducedMotion],
    );

    useImperativeHandle(ref, () => ({ requestOpen }), [requestOpen]);

    return (
      <div
        data-chat-artifact-root=""
        data-mode={mode}
        data-open={open ? "true" : "false"}
        className={cn(
          "relative w-full overflow-hidden rounded-lg border border-border-default bg-surface-default",
          PANEL_MODE_CLASSES[mode],
          className,
        )}
      >
        <div
          ref={chatRef}
          tabIndex={-1}
          className={cn(
            "h-full min-h-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring",
            mode === "push" && open ? "w-1/2" : "w-full",
          )}
        >
          {children}
        </div>
        <div
          ref={panelRef}
          role="region"
          aria-label={label}
          aria-hidden={!open}
          inert={!open}
          tabIndex={-1}
          data-chat-artifact-panel=""
          className={cn(
            "absolute inset-y-0 right-0 z-10 w-1/2 overflow-y-auto border-l border-border-default bg-surface-raised p-3 outline-none",
            "transition-[translate] duration-[var(--motion-panel-duration)] ease-[var(--motion-panel-timing-function)] motion-reduce:transition-none",
            "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring",
            open ? "translate-x-0" : "translate-x-full",
            mode === "overlay" && "shadow-overlay",
          )}
        >
          {panel}
        </div>
      </div>
    );
  },
);
