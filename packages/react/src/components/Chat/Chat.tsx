"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui-components/react/collapsible";
import { PreviewCard as PreviewCardPrimitive } from "@base-ui-components/react/preview-card";
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
  type ForwardedRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "../../lib/cn";
import { Button } from "../Button/Button";
import { Card } from "../Card/Card";
import { Chip } from "../Chip/Chip";
import { Dot } from "../Dot/Dot";
import { IconButton } from "../IconButton/IconButton";
import { Input } from "../Input/Input";
import { Text } from "../Text/Text";

/* -------------------------------------------------------------------------- */
/* Shared helpers                                                             */
/* -------------------------------------------------------------------------- */

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

function useMotionMilliseconds(name: string, fallback: number, ref: { current: Element | null }) {
  const [value, setValue] = useState(fallback);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof getComputedStyle !== "function") return;
    const raw = getComputedStyle(node).getPropertyValue(`--motion-${name}-duration`).trim();
    const parsed = Number.parseFloat(raw);
    if (Number.isFinite(parsed) && parsed > 0) setValue(parsed);
  }, [name, ref]);

  return value;
}

function assignRef<T>(ref: ForwardedRef<T>, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 13V3" />
      <path d="M4 7l4-4 4 4" />
    </svg>
  );
}

function StopIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="5" y="5" width="6" height="6" rx="1" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m3.5 8.3 3 3 6-6.5" />
    </svg>
  );
}

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
      <path
        d="M13.5 8A5.5 5.5 0 0 0 8 2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

function Caret() {
  return (
    <span
      data-chat-caret=""
      aria-hidden="true"
      className="ml-1 inline-block h-4 w-2 bg-content-primary align-text-bottom motion-safe:animate-chat-caret motion-reduce:animate-none"
    />
  );
}

type ToolStatus = "queued" | "running" | "done" | "error";

const TOOL_STATUS_LABEL: Record<ToolStatus, string> = {
  queued: "Queued",
  running: "Running",
  done: "Done",
  error: "Error",
};

/**
 * A running spinner crossfades into a done check with the swap tokens.
 * Both glyphs are stacked, so no layout property changes.
 */
function ToolStatusMark({ status }: { status: ToolStatus }) {
  const running = status === "running";
  const done = status === "done";

  return (
    <span
      aria-hidden="true"
      className="relative flex size-3 items-center justify-center text-success-base"
    >
      {status === "queued" || status === "error" ? (
        <Dot tone={status === "error" ? "error" : "neutral"} size="sm" />
      ) : null}
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center text-content-secondary",
          "transition-opacity duration-[var(--motion-swap-out-duration)] ease-[var(--motion-swap-out-timing-function)] motion-reduce:transition-none",
          running ? "opacity-100" : "opacity-0",
        )}
      >
        <SpinnerIcon className="size-3 motion-safe:animate-chat-spin motion-reduce:animate-none" />
      </span>
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center",
          "transition-opacity duration-[var(--motion-swap-in-duration)] ease-[var(--motion-swap-in-timing-function)] motion-reduce:transition-none",
          done ? "opacity-100" : "opacity-0",
        )}
      >
        <CheckIcon className="size-3" />
      </span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Chat                                                                       */
/* -------------------------------------------------------------------------- */

export type ChatProps = HTMLAttributes<HTMLDivElement>;

/** Layout root for a conversation: a column with a message list and composer. */
export const Chat = forwardRef<HTMLDivElement, ChatProps>(function Chat(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        "flex min-h-0 flex-col gap-3 font-sans text-body-md text-content-primary",
        className,
      )}
      {...props}
    />
  );
});

/* -------------------------------------------------------------------------- */
/* ChatMessageList                                                            */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* ChatMessage                                                                */
/* -------------------------------------------------------------------------- */

export type ChatMessageProps = Omit<HTMLAttributes<HTMLDivElement>, "actions"> & {
  from: "user" | "assistant" | "system";
  state?: "complete" | "streaming" | "error";
  /** Toolbar slot. Kept in the DOM at a fixed height and inert while hidden. */
  actions?: ReactNode;
  /** Controlled visibility of the actions row. When omitted, hover and focus control it. */
  actionsOpen?: boolean;
  /** Initial visibility when the actions row is uncontrolled. */
  defaultActionsOpen?: boolean;
  /** Called when hover or focus asks the actions row to open or close. */
  onActionsOpenChange?: (open: boolean) => void;
  onRetry?: () => void;
  retryLabel?: string;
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

/* -------------------------------------------------------------------------- */
/* ChatComposer                                                               */
/* -------------------------------------------------------------------------- */

export type ChatAttachment = { id: string; label: string };

export type ChatComposerProps = {
  /** Visible-to-assistive-tech label for the input. Required. */
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
  onStop?: () => void;
  state?: "idle" | "generating";
  attachments?: ChatAttachment[];
  onRemoveAttachment?: (id: string) => void;
  placeholder?: string;
  submitLabel?: string;
  stopLabel?: string;
  className?: string;
};

const COMPOSER_STATE_CLASSES: Record<NonNullable<ChatComposerProps["state"]>, string> = {
  idle: "",
  generating: "",
};

/** Controlled composer: published Input, removable Chip attachments, IconButton send/stop. */
export function ChatComposer({
  label,
  value,
  onValueChange,
  onSubmit,
  onStop,
  state = "idle",
  attachments = [],
  onRemoveAttachment,
  placeholder = "Ask a question or make a change",
  submitLabel = "Send",
  stopLabel = "Stop generating",
  className,
}: ChatComposerProps) {
  const inputId = useId();
  const generating = state === "generating";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (generating || value.trim().length === 0) return;
    onSubmit();
  };

  return (
    <form
      aria-busy={generating ? true : undefined}
      data-state={state}
      onSubmit={handleSubmit}
      className={cn(
        "flex w-full flex-col gap-2 rounded-lg border border-border-default bg-surface-default p-2",
        COMPOSER_STATE_CLASSES[state],
        className,
      )}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>

      {attachments.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {attachments.map((attachment) => (
            <Chip
              key={attachment.id}
              className="motion-safe:animate-chat-row-in"
              onRemove={onRemoveAttachment ? () => onRemoveAttachment(attachment.id) : undefined}
              removeLabel={`Remove ${attachment.label}`}
            >
              {attachment.label}
            </Chip>
          ))}
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        <Input
          id={inputId}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 border-0 bg-transparent"
        />
        <IconButton
          type={generating ? "button" : "submit"}
          label={generating ? stopLabel : submitLabel}
          variant="filled"
          size="sm"
          onClick={generating ? onStop : undefined}
          disabled={generating && !onStop}
        >
          <span aria-hidden="true" className="relative flex size-4 items-center justify-center">
            <SendIcon
              className={cn(
                "absolute size-4 transition-[opacity,scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
                generating ? "scale-50 opacity-0" : "scale-100 opacity-100",
              )}
            />
            <StopIcon
              className={cn(
                "absolute size-4 transition-[opacity,scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
                generating ? "scale-100 opacity-100" : "scale-50 opacity-0",
              )}
            />
          </span>
        </IconButton>
      </div>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/* ChatCitation                                                               */
/* -------------------------------------------------------------------------- */

export type ChatCitationProps = {
  /** Accessible name, e.g. "Source 1: wrenfield.com". Required. */
  label: string;
  domain: string;
  title: string;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

/**
 * An inline, full-radius citation pill. Hover or focus opens a source card
 * with the overlay elevation. The enter/exit motion uses the state-change token.
 */
export function ChatCitation({
  label,
  domain,
  title,
  children,
  open,
  onOpenChange,
  className,
}: ChatCitationProps) {
  return (
    <PreviewCardPrimitive.Root
      open={open}
      onOpenChange={onOpenChange ? (next: boolean) => onOpenChange(next) : undefined}
    >
      <PreviewCardPrimitive.Trigger
        render={
          <Button
            variant="outlined"
            size="xs"
            aria-label={label}
            className={cn("align-middle", className)}
          >
            {children}
          </Button>
        }
      />
      <PreviewCardPrimitive.Portal>
        <PreviewCardPrimitive.Positioner
          side="bottom"
          align="start"
          sideOffset={8}
          className="z-50"
        >
          <PreviewCardPrimitive.Popup
            role="tooltip"
            data-chat-citation-card=""
            className={cn(
              "max-w-64 origin-[var(--transform-origin)] rounded-md border border-border-default bg-surface-default p-3 shadow-overlay",
              "transition-[opacity,scale,translate] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
              "data-[starting-style]:-translate-y-1 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
              "data-[ending-style]:-translate-y-1 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
              "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[starting-style]:opacity-100",
              "motion-reduce:data-[ending-style]:translate-y-0 motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[ending-style]:opacity-100",
            )}
          >
            <span className="block text-caption text-content-secondary">{domain}</span>
            <span className="mt-1 block text-label-sm text-content-primary">{title}</span>
          </PreviewCardPrimitive.Popup>
        </PreviewCardPrimitive.Positioner>
      </PreviewCardPrimitive.Portal>
    </PreviewCardPrimitive.Root>
  );
}

/* -------------------------------------------------------------------------- */
/* ChatToolCall                                                               */
/* -------------------------------------------------------------------------- */

export type ChatToolCallProps = {
  title: string;
  status?: ToolStatus;
  meta?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

/**
 * A one-line tool call that expands to its evidence. Expansion changes layout
 * immediately; only opacity and translate animate, never height or grid rows.
 */
export const ChatToolCall = forwardRef<HTMLDivElement, ChatToolCallProps>(function ChatToolCall(
  { title, status = "queued", meta, icon, children, defaultOpen, open, onOpenChange, className },
  ref,
) {
  return (
    <CollapsiblePrimitive.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange ? (next: boolean) => onOpenChange(next) : undefined}
    >
      <Card
        ref={ref}
        data-status={status}
        className={cn("w-full max-w-80 overflow-hidden", className)}
      >
        <CollapsiblePrimitive.Trigger
          className={cn(
            "group flex w-full items-center gap-2 p-3 text-left text-label-sm text-content-primary outline-none",
            "transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring",
          )}
        >
          <ToolStatusMark status={status} />
          {icon ? (
            <span
              aria-hidden="true"
              className="flex size-4 shrink-0 items-center justify-center text-content-secondary"
            >
              {icon}
            </span>
          ) : null}
          <span className="min-w-0 flex-1 truncate">
            {title}
            <span className="sr-only"> — {TOOL_STATUS_LABEL[status]}</span>
          </span>
          {meta ? (
            <span className="shrink-0 text-caption text-content-secondary">{meta}</span>
          ) : null}
          <ChevronIcon className="size-3 shrink-0 text-content-tertiary transition-[rotate] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none group-data-[panel-open]:rotate-180" />
        </CollapsiblePrimitive.Trigger>
        <CollapsiblePrimitive.Panel
          data-chat-tool-call-panel=""
          className={cn(
            "overflow-hidden border-t border-border-default",
            "transition-[opacity,translate] duration-[var(--motion-row-in-duration)] ease-[var(--motion-row-in-timing-function)] motion-reduce:transition-none",
            "data-[starting-style]:-translate-y-1 data-[starting-style]:opacity-0",
            "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[starting-style]:opacity-100",
          )}
        >
          <div className="p-3 text-body-sm text-content-secondary">{children}</div>
        </CollapsiblePrimitive.Panel>
      </Card>
    </CollapsiblePrimitive.Root>
  );
});

/* -------------------------------------------------------------------------- */
/* ChatToolTimeline                                                           */
/* -------------------------------------------------------------------------- */

export type ChatToolTimelineItem = {
  id: string;
  title: string;
  status?: ToolStatus;
  icon?: ReactNode;
  meta?: ReactNode;
};

export type ChatToolTimelineProps = {
  label: string;
  heading?: ReactNode;
  items: ChatToolTimelineItem[];
  className?: string;
};

/** An ordered tool-call rail. New rows use the row-in token; status marks crossfade. */
export function ChatToolTimeline({ label, heading, items, className }: ChatToolTimelineProps) {
  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      {heading ? (
        <p aria-live="polite" className="text-caption text-content-secondary tabular-nums">
          {heading}
        </p>
      ) : null}
      <div className="relative">
        <span aria-hidden="true" className="absolute inset-y-1 left-2 w-px bg-border-strong" />
        <ol role="list" aria-label={label} className="flex flex-col gap-2">
          {items.map((item) => (
            <li
              key={item.id}
              data-status={item.status ?? "queued"}
              className="relative flex items-center gap-2 pl-5 text-body-sm text-content-primary motion-safe:animate-chat-row-in"
            >
              <span className="absolute left-0 flex size-4 items-center justify-center rounded-full bg-surface-muted">
                <ToolStatusMark status={item.status ?? "queued"} />
              </span>
              {item.icon ? (
                <span
                  aria-hidden="true"
                  className="flex size-3 shrink-0 items-center justify-center text-content-secondary"
                >
                  {item.icon}
                </span>
              ) : null}
              <span className="min-w-0 flex-1 truncate">
                {item.title}
                <span className="sr-only"> — {TOOL_STATUS_LABEL[item.status ?? "queued"]}</span>
              </span>
              {item.meta ? (
                <span className="shrink-0 text-caption text-content-secondary">{item.meta}</span>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ChatApproval                                                               */
/* -------------------------------------------------------------------------- */

export type ChatApprovalProps = {
  title: string;
  description?: string;
  result?: "idle" | "approved" | "denied";
  onAllow: () => void;
  onDeny: () => void;
  allowLabel?: string;
  denyLabel?: string;
  approvedText?: string;
  deniedText?: string;
  className?: string;
};

const APPROVAL_RESULT_CLASSES: Record<NonNullable<ChatApprovalProps["result"]>, string> = {
  idle: "",
  approved: "text-success-base",
  denied: "text-error-base",
};

/** An inline permission request with two equal actions and a status result. */
export function ChatApproval({
  title,
  description,
  result = "idle",
  onAllow,
  onDeny,
  allowLabel = "Allow",
  denyLabel = "Deny",
  approvedText = "Approved — the action is live",
  deniedText = "Denied — nothing happened",
  className,
}: ChatApprovalProps) {
  const titleId = useId();

  return (
    <Card
      data-result={result}
      role="group"
      aria-labelledby={titleId}
      className={cn("w-full max-w-80 p-3 motion-safe:animate-chat-row-in", className)}
    >
      <Text as="h3" id={titleId} size="body-sm" className="font-semibold text-content-primary">
        {title}
      </Text>
      {description ? (
        <Text as="p" size="caption" tone="secondary" className="mt-1">
          {description}
        </Text>
      ) : null}

      {result === "idle" ? (
        <div className="mt-3 flex gap-2">
          <Button variant="tonal" size="sm" className="flex-1" onClick={onAllow}>
            {allowLabel}
          </Button>
          <Button variant="tonal" size="sm" className="flex-1" onClick={onDeny}>
            {denyLabel}
          </Button>
        </div>
      ) : (
        <p
          role="status"
          className={cn(
            "mt-3 flex items-center gap-1 text-caption",
            APPROVAL_RESULT_CLASSES[result],
          )}
        >
          <span aria-hidden="true">{result === "approved" ? "✓" : "✕"}</span>
          {result === "approved" ? approvedText : deniedText}
        </p>
      )}
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* ChatStatus                                                                 */
/* -------------------------------------------------------------------------- */

export type ChatStatusProps = {
  variant: "dots" | "shimmer" | "ticker" | "phase";
  /** The status word. Required: a loop alone is not a status. */
  label: string;
  state?: "thinking" | "working" | "done" | "error";
  className?: string;
};

const STATUS_VARIANT_CLASSES: Record<ChatStatusProps["variant"], string> = {
  dots: "",
  shimmer: "",
  ticker: "",
  phase: "",
};

const STATUS_STATE_CLASSES: Record<NonNullable<ChatStatusProps["state"]>, string> = {
  thinking: "",
  working: "",
  done: "",
  error: "",
};

function statusTone(state: NonNullable<ChatStatusProps["state"]>) {
  if (state === "done") return "success" as const;
  if (state === "error") return "error" as const;
  return "neutral" as const;
}

/**
 * A status word with the loop that fits the wait. Every variant keeps the word
 * visible; under reduced motion the loops stop and the word remains.
 */
export function ChatStatus({ variant, label, state = "thinking", className }: ChatStatusProps) {
  const reducedMotion = usePrefersReducedMotion();
  const looping = state === "thinking" || state === "working";
  const tone = statusTone(state);
  const [previousLabel, setPreviousLabel] = useState<string | null>(null);
  const currentLabelRef = useRef(label);

  useEffect(() => {
    if (label === currentLabelRef.current) return;
    setPreviousLabel(currentLabelRef.current);
    currentLabelRef.current = label;
    if (reducedMotion) setPreviousLabel(null);
  }, [label, reducedMotion]);

  const rootClasses = cn(
    "flex items-center gap-2 text-body-sm text-content-secondary",
    STATUS_VARIANT_CLASSES[variant],
    STATUS_STATE_CLASSES[state],
    className,
  );

  if (variant === "dots") {
    return (
      <p role="status" aria-live={looping ? "off" : "polite"} className={rootClasses}>
        <span className="flex items-center gap-1" aria-hidden="true">
          <Dot
            size="sm"
            tone={tone}
            className={looping ? "motion-safe:animate-chat-typing motion-reduce:animate-none" : ""}
          />
          <Dot
            size="sm"
            tone={tone}
            className={
              looping
                ? "motion-safe:animate-chat-typing motion-reduce:animate-none [animation-delay:var(--motion-typing-dots-delay)]"
                : ""
            }
          />
          <Dot
            size="sm"
            tone={tone}
            className={
              looping
                ? "motion-safe:animate-chat-typing motion-reduce:animate-none [animation-delay:calc(var(--motion-typing-dots-delay)*2)]"
                : ""
            }
          />
        </span>
        <span>{label}</span>
      </p>
    );
  }

  if (variant === "shimmer") {
    return (
      <p role="status" aria-live={looping ? "off" : "polite"} className={rootClasses}>
        <span
          className={cn(
            "text-label-md",
            looping
              ? "bds-chat-shimmer-text motion-safe:animate-chat-shimmer motion-reduce:animate-none"
              : "text-content-secondary",
          )}
        >
          {label}
        </span>
      </p>
    );
  }

  if (variant === "ticker") {
    return (
      <p role="status" aria-live={looping ? "off" : "polite"} className={rootClasses}>
        <Dot
          tone={tone}
          className={looping ? "motion-safe:animate-chat-pulse motion-reduce:animate-none" : ""}
        />
        <span className="tabular-nums">{label}</span>
      </p>
    );
  }

  return (
    <p role="status" aria-live={looping ? "off" : "polite"} className={rootClasses}>
      <Dot
        tone={tone}
        className={looping ? "motion-safe:animate-chat-pulse motion-reduce:animate-none" : ""}
      />
      <span className="relative inline-flex min-w-0">
        {previousLabel ? (
          <span
            key={previousLabel}
            aria-hidden="true"
            onAnimationEnd={() => setPreviousLabel(null)}
            className="absolute inset-0 whitespace-nowrap text-content-secondary motion-safe:animate-chat-phase-out"
          >
            {previousLabel}
          </span>
        ) : null}
        <span
          key={label}
          className="whitespace-nowrap motion-safe:animate-chat-phase-in motion-reduce:animate-none"
        >
          {label}
        </span>
      </span>
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/* ChatStreamingText                                                          */
/* -------------------------------------------------------------------------- */

export type ChatStreamingSegment = {
  id: string;
  content: ReactNode;
  /** Marks a segment that just committed a markdown token. */
  emphasis?: boolean;
};

export type ChatStreamingTextProps = {
  variant: "fade" | "caret" | "typewriter" | "markdown";
  /** Fade: committed blocks, oldest first. */
  blocks?: string[];
  /** Caret and typewriter: the text to reveal. */
  text?: string;
  /** Caret: whether text is still arriving. */
  streaming?: boolean;
  /** Typewriter: characters visible on mount. */
  initialCharacters?: number;
  /** Typewriter: pause the cadence without losing the revealed text. */
  playing?: boolean;
  /** Typewriter: fires once when the whole text is visible. */
  onComplete?: () => void;
  /** Markdown: committed segments, in order. */
  segments?: ChatStreamingSegment[];
  className?: string;
};

const STREAMING_VARIANT_CLASSES: Record<ChatStreamingTextProps["variant"], string> = {
  fade: "",
  caret: "",
  typewriter: "",
  markdown: "",
};

/**
 * The four streaming presentations. New fade blocks resolve with the
 * `stream-in` token; the caret blinks with `caret-blink`; the typewriter reads
 * its cadence from `typewriter`; committed markdown flashes once.
 */
export function ChatStreamingText({
  variant,
  blocks = [],
  text = "",
  streaming = false,
  initialCharacters = 0,
  playing = true,
  onComplete,
  segments = [],
  className,
}: ChatStreamingTextProps) {
  const reducedMotion = usePrefersReducedMotion();
  const nodeRef = useRef<HTMLParagraphElement>(null);
  const cadence = useMotionMilliseconds("typewriter", 45, nodeRef);
  const [visibleCharacters, setVisibleCharacters] = useState(() =>
    Math.min(Math.max(initialCharacters, 0), text.length),
  );
  const completedRef = useRef(false);
  const lastTextRef = useRef(text);

  useEffect(() => {
    if (lastTextRef.current === text) return;
    lastTextRef.current = text;
    completedRef.current = false;
    setVisibleCharacters(Math.min(Math.max(initialCharacters, 0), text.length));
  }, [text, initialCharacters]);

  useEffect(() => {
    if (reducedMotion) setVisibleCharacters(text.length);
  }, [reducedMotion, text]);

  useEffect(() => {
    if (variant !== "typewriter" || reducedMotion || !playing) return;
    if (visibleCharacters >= text.length) return;
    const timer = setTimeout(() => {
      setVisibleCharacters((count) => Math.min(count + 1, text.length));
    }, cadence);
    return () => clearTimeout(timer);
  }, [variant, reducedMotion, playing, visibleCharacters, text.length, cadence]);

  useEffect(() => {
    if (variant !== "typewriter") return;
    if (visibleCharacters < text.length) {
      completedRef.current = false;
      return;
    }
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete?.();
  }, [variant, visibleCharacters, text.length, onComplete]);

  if (variant === "fade") {
    return (
      <div className={cn("flex flex-col gap-3", STREAMING_VARIANT_CLASSES.fade, className)}>
        {blocks.map((block, index) => (
          <p
            key={index}
            className="text-body-md leading-5 text-content-primary transition-opacity duration-[var(--motion-stream-in-duration)] ease-[var(--motion-stream-in-timing-function)] starting:opacity-0 motion-reduce:transition-none motion-reduce:starting:opacity-100 motion-reduce:opacity-100"
          >
            {block}
          </p>
        ))}
      </div>
    );
  }

  if (variant === "caret") {
    return (
      <p
        className={cn(
          "text-body-sm leading-5 text-content-primary",
          STREAMING_VARIANT_CLASSES.caret,
          className,
        )}
      >
        {text}
        {streaming ? <Caret /> : null}
      </p>
    );
  }

  if (variant === "typewriter") {
    return (
      <p
        ref={nodeRef}
        data-variant="typewriter"
        className={cn(
          "text-body-sm leading-5 text-content-primary",
          STREAMING_VARIANT_CLASSES.typewriter,
          className,
        )}
      >
        {text.slice(0, visibleCharacters)}
        {visibleCharacters < text.length ? <Caret /> : null}
      </p>
    );
  }

  return (
    <p
      className={cn(
        "text-body-sm leading-5 text-content-primary",
        STREAMING_VARIANT_CLASSES.markdown,
        className,
      )}
    >
      {segments.map((segment) =>
        segment.emphasis ? (
          <strong
            key={segment.id}
            className="rounded-sm font-semibold motion-safe:animate-chat-markdown-flash motion-reduce:bg-accent-container"
          >
            {segment.content}
          </strong>
        ) : (
          <span key={segment.id}>{segment.content}</span>
        ),
      )}
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/* ChatArtifactPanel                                                          */
/* -------------------------------------------------------------------------- */

export type ChatArtifactPanelHandle = {
  /** Open or close the panel inside a scoped View Transition when supported. */
  requestOpen: (open: boolean, options?: { focus?: boolean }) => void;
};

export type ChatArtifactPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Accessible name for the artifact region. Required. */
  label: string;
  panel: ReactNode;
  children: ReactNode;
  mode?: "push" | "overlay";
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
