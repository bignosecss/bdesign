"use client";

import { forwardRef, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { assignRef } from "../../lib/chat-shared";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";

export type ChatMessageProps = Omit<HTMLAttributes<HTMLDivElement>, "actions"> & {
  /** Sender role; controls alignment and bubble surface. */
  from: "user" | "assistant" | "system";
  /** Delivery state; streaming marks the bubble busy and error adds the retry row. */
  state?: "complete" | "streaming" | "error";
  /** Toolbar slot. Kept in the DOM at a fixed height and inert while hidden. */
  actions?: ReactNode;
  /** Controlled visibility of the actions row. When omitted, hover and focus control it. */
  actionsOpen?: boolean;
  /** Initial visibility when the actions row is uncontrolled. */
  defaultActionsOpen?: boolean;
  /** Called when hover or focus asks the actions row to open or close. */
  onActionsOpenChange?: (open: boolean) => void;
  /** Called when the inline Retry action is pressed in the error state. */
  onRetry?: () => void;
  /** Label of the inline retry action. Defaults to "Retry". */
  retryLabel?: string;
  /** Error message announced in the alert row. Defaults to "Response failed". */
  errorLabel?: string;
  /** Accessible name for the message group. Defaults to the sender role. */
  label?: string;
};

const SENDER_LABEL: Record<ChatMessageProps["from"], string> = {
  user: "User message",
  assistant: "Assistant message",
  system: "System message",
};

const MESSAGE_STATE_CLASSES: Record<NonNullable<ChatMessageProps["state"]>, string> = {
  complete: "",
  streaming: "",
  error: "border-error-base",
};

/**
 * One transcript message. Actions are always mounted at a fixed row height so
 * revealing them never moves the bubble; they stay inert until hover or focus.
 */
export const ChatMessage = forwardRef<HTMLDivElement, ChatMessageProps>(function ChatMessage(
  {
    from,
    state = "complete",
    actions,
    actionsOpen,
    defaultActionsOpen = false,
    onActionsOpenChange,
    onRetry,
    retryLabel = "Retry",
    errorLabel = "Response failed",
    label,
    className,
    children,
    ...props
  },
  ref,
) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [uncontrolledActionsOpen, setUncontrolledActionsOpen] = useState(defaultActionsOpen);
  const interactive = Boolean(actions);
  const isSystem = from === "system";
  const actionsVisible = actionsOpen ?? uncontrolledActionsOpen;
  const showActions = Boolean(actions) && actionsVisible;

  const setActionsOpen = (next: boolean) => {
    if (next === actionsVisible) return;
    if (actionsOpen === undefined) setUncontrolledActionsOpen(next);
    onActionsOpenChange?.(next);
  };

  const closeActions = () => {
    if (innerRef.current?.contains(document.activeElement)) return;
    setActionsOpen(false);
  };

  const bubbleClasses = cn(
    "max-w-80 rounded-lg px-3 py-2 text-body-md leading-5",
    from === "user"
      ? "bg-surface-raised text-content-primary"
      : "border border-border-default bg-surface-default text-content-primary",
    state === "error" && MESSAGE_STATE_CLASSES.error,
    state === "error" && "motion-safe:animate-chat-shake",
  );

  return (
    <div
      ref={(node) => {
        innerRef.current = node;
        assignRef(ref, node);
      }}
      role="group"
      aria-label={label ?? SENDER_LABEL[from]}
      tabIndex={interactive ? 0 : undefined}
      data-from={from}
      data-state={state}
      onMouseEnter={() => {
        if (interactive) setActionsOpen(true);
      }}
      onMouseLeave={closeActions}
      onFocus={() => {
        if (interactive) setActionsOpen(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          closeActions();
        }
      }}
      className={cn(
        "flex flex-col rounded-lg outline-none",
        from === "user" ? "items-end" : "items-start",
        interactive &&
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        className,
      )}
      {...props}
    >
      {isSystem ? (
        <Text as="p" size="caption" tone="secondary" className="px-1 text-center">
          {children}
        </Text>
      ) : (
        <div className={bubbleClasses} aria-busy={state === "streaming" ? true : undefined}>
          {children}
        </div>
      )}

      {state === "error" ? (
        <div
          role="alert"
          className="mt-2 flex w-full max-w-80 items-center gap-2 text-label-sm text-error-base"
        >
          <span aria-hidden="true">!</span>
          <span>{errorLabel}</span>
          {onRetry ? (
            <Button variant="outlined" size="sm" onClick={onRetry} className="ml-auto">
              {retryLabel}
            </Button>
          ) : null}
        </div>
      ) : null}

      {actions ? (
        <div
          inert={!showActions}
          className={cn(
            "mt-1 flex min-h-7 items-center gap-1",
            "transition-[opacity,translate] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
            showActions ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
            from === "user" ? "justify-end" : "justify-start",
          )}
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
});
