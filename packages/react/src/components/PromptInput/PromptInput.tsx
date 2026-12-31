"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button/Button";
import { Chip } from "../Chip/Chip";
import { IconButton } from "../IconButton/IconButton";
import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltip/Tooltip";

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

function PaperclipIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M11.5 4.5l-5.6 5.6a1.8 1.8 0 1 0 2.6 2.6l5.6-5.6a3.2 3.2 0 0 0-4.5-4.5L4.2 8.5" />
    </svg>
  );
}

function EditIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M11 2.5l2.5 2.5-8 8L3 13l.5-2.5 8-8z" />
      <path d="M9.5 4l2.5 2.5" />
    </svg>
  );
}

function RemoveIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={className}>
      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* PromptInput                                                                */
/* -------------------------------------------------------------------------- */

export type PromptInputAttachment = {
  /** Stable attachment identifier passed to `onRemoveAttachment`. */
  id: string;
  /** Visible chip label. */
  label: string;
};

export type PromptInputQueuedItem = {
  /** Stable identifier passed to the queue callbacks. */
  id: string;
  /** Follow-up text; the row truncates it visually while keeping the full string in the DOM. */
  text: string;
  /** Attachments queued with the follow-up; labels appear under the text. */
  attachments?: PromptInputAttachment[];
};

export type PromptInputProps = {
  /** Visible-to-assistive-tech label for the composer. Required. */
  label: string;
  /** Controlled composer text. */
  value: string;
  /** Called with the next text on every edit. */
  onValueChange: (value: string) => void;
  /** Called when the form submits non-whitespace text or at least one attachment while idle. */
  onSubmit: () => void;
  /** Called when the stop button is pressed while generating. */
  onStop?: () => void;
  /** Controlled follow-up drafts shown as compact rows above the textarea. */
  queued?: readonly PromptInputQueuedItem[];
  /**
   * Called when Enter is pressed while generating with a non-empty draft or an attachment.
   * The component does not clear value or attachments; the caller owns that state.
   */
  onQueueAdd?: () => void;
  /** Called with the queued item id when its edit action is pressed. */
  onQueueEdit?: (id: string) => void;
  /** Called with the queued item id when its steer action is pressed. */
  onQueueSteer?: (id: string) => void;
  /** Called with the queued item id when its remove action is pressed. */
  onQueueRemove?: (id: string) => void;
  /** Composer state; generating swaps send for stop and marks the form busy. Defaults to "idle". */
  state?: "idle" | "generating";
  /** Removable attachments shown as Chips above the textarea. */
  attachments?: PromptInputAttachment[];
  /** Called with the attachment id when its remove button is pressed. */
  onRemoveAttachment?: (id: string) => void;
  /** Textarea placeholder text. Defaults to "Ask a question or make a change". */
  placeholder?: string;
  /** Accessible label of the send button. Defaults to "Send". */
  submitLabel?: string;
  /** Accessible label of the stop button. Defaults to "Stop generating". */
  stopLabel?: string;
  /** Localized keyboard hint wired to the textarea with aria-describedby. Pass "" to omit it. */
  keyboardHint?: string;
  /** Leading controls rendered before the textarea in the input row, e.g. an options menu. */
  leading?: ReactNode;
  /** Toolbar controls rendered in the flexible footer area before the primary action. */
  toolbar?: ReactNode;
  /** Toolbar controls rendered to the right of `toolbar`, immediately before send or stop. */
  toolbarEnd?: ReactNode;
  /** Accessible name of the queued items list. Defaults to "Queued messages". */
  queueLabel?: string;
  /** Visible label of the steer action on a queued row. Defaults to "Steer". */
  steerLabel?: string;
  /** Accessible name of the edit action on a queued row. Defaults to "Edit queued message". */
  editLabel?: string;
  /** Accessible name of the remove action on a queued row. Defaults to "Remove queued message". */
  removeLabel?: string;
  /** Screen-reader hint wired to the textarea while Enter queues. Pass "" to omit it. */
  queuedAddLabel?: string;
  /** Validation message rendered below the shell with role="alert"; marks the textarea invalid. */
  error?: string;
  /** Disables the textarea and primary action, marks the shell disabled and fades it. */
  disabled?: boolean;
  /** Extra classes merged onto the form. */
  className?: string;
};

const DEFAULT_KEYBOARD_HINT = "Press Enter to send, Shift+Enter for a new line.";
const DEFAULT_QUEUED_ADD_HINT = "Press Enter to queue the next message while generating.";

const ICON_TRANSITION =
  "absolute size-4 transition-[opacity,scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Parses a CSS time token (ms or s) from a custom property into milliseconds. */
function parseCssTime(value: string): number {
  const trimmed = value.trim();
  if (!trimmed) return 0;
  const numeric = Number.parseFloat(trimmed);
  if (!Number.isFinite(numeric)) return 0;
  if (trimmed.endsWith("ms")) return numeric;
  if (trimmed.endsWith("s")) return numeric * 1000;
  return numeric;
}

/**
 * Controlled single-layer composer: a filled shell around queued follow-up rows,
 * removable Chip attachments, an auto-growing native textarea, a split toolbar
 * footer and one filled IconButton that swaps send for stop while generating.
 * Enter submits sendable drafts when idle and queues them when generating with
 * `onQueueAdd`; the height grows with content without animating and caps at 208px.
 */
export function PromptInput({
  label,
  value,
  onValueChange,
  onSubmit,
  onStop,
  queued = [],
  onQueueAdd,
  onQueueEdit,
  onQueueSteer,
  onQueueRemove,
  state = "idle",
  attachments = [],
  onRemoveAttachment,
  placeholder = "Ask a question or make a change",
  submitLabel = "Send",
  stopLabel = "Stop generating",
  keyboardHint = DEFAULT_KEYBOARD_HINT,
  leading,
  toolbar,
  toolbarEnd,
  queueLabel = "Queued messages",
  steerLabel = "Steer",
  editLabel = "Edit queued message",
  removeLabel = "Remove queued message",
  queuedAddLabel = DEFAULT_QUEUED_ADD_HINT,
  error,
  disabled = false,
  className,
}: PromptInputProps) {
  const textareaId = useId();
  const hintId = `${textareaId}-hint`;
  const queueHintId = `${textareaId}-queue`;
  const errorId = `${textareaId}-error`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [multiline, setMultiline] = useState(false);
  const generating = state === "generating";
  const canSubmit = value.trim().length > 0 || attachments.length > 0;
  const sendDisabled = disabled || (generating ? !onStop : !canSubmit);
  const showQueueHint = generating && Boolean(onQueueAdd) && queuedAddLabel.length > 0;
  const describedBy =
    [keyboardHint ? hintId : null, showQueueHint ? queueHintId : null, error ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  // `field-sizing-content` grows the textarea in modern browsers. Older
  // browsers keep a fixed height, so mirror the content height while CSS
  // min-height and max-height still clamp it and allow internal scrolling.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    if (typeof CSS !== "undefined" && CSS.supports?.("field-sizing", "content")) return;
    textarea.style.height = "auto";
    if (textarea.scrollHeight > 0) textarea.style.height = `${textarea.scrollHeight}px`;
  }, [value]);

  // Once the content needs more than one line, the composer switches from the
  // inline single-row arrangement to the stacked ChatGPT-style layout: text on
  // its own full-width row, leading actions and send on the row below.
  const syncMultiline = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const style = getComputedStyle(textarea);
    const lineHeight = Number.parseFloat(style.lineHeight);
    const padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom);
    const minHeight = Number.parseFloat(style.minHeight);
    const singleLine = Math.max(
      Number.isFinite(lineHeight) && Number.isFinite(padding) ? lineHeight + padding : 0,
      Number.isFinite(minHeight) ? minHeight : 0,
    );
    const next =
      textarea.value.includes("\n") || (singleLine > 0 && textarea.scrollHeight > singleLine + 1);
    setMultiline((current) => (current === next ? current : next));
  };

  useIsomorphicLayoutEffect(() => {
    syncMultiline();
  });

  useIsomorphicLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(syncMultiline);
    observer.observe(textarea);
    return () => observer.disconnect();
  }, []);

  // Animate shell height between measured content sizes when lines are added
  // or removed. The content wrapper keeps a stable natural height, so the
  // animation interpolates the shell box around it without scaling text.
  useIsomorphicLayoutEffect(() => {
    const shell = shellRef.current;
    const content = contentRef.current;
    if (!shell || !content) return;
    let animation: Animation | null = null;
    const measure = () => {
      const style = getComputedStyle(shell);
      const padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom);
      const border =
        Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth);
      return content.getBoundingClientRect().height + padding + border;
    };
    let target = measure();
    const clearAnimation = (instance: Animation) => {
      if (animation !== instance) return;
      animation = null;
      shell.style.overflow = "";
    };
    const resize = () => {
      const next = measure();
      if (Math.abs(next - target) < 0.5) return;
      const from =
        animation && animation.playState === "running"
          ? shell.getBoundingClientRect().height
          : target;
      target = next;
      if (typeof shell.animate !== "function") return;
      const reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const style = getComputedStyle(shell);
      const duration = parseCssTime(style.getPropertyValue("--motion-panel-duration"));
      const easing =
        style.getPropertyValue("--motion-panel-timing-function").trim() ||
        "cubic-bezier(0.32, 0.72, 0, 1)";
      if (reduced || duration <= 0) return;
      animation?.cancel();
      shell.style.overflow = "clip";
      const instance = shell.animate([{ height: `${from}px` }, { height: `${next}px` }], {
        duration,
        easing,
      });
      animation = instance;
      instance.addEventListener("finish", () => clearAnimation(instance));
      instance.addEventListener("cancel", () => clearAnimation(instance));
    };
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(resize);
    observer.observe(content);
    return () => {
      observer.disconnect();
      animation?.cancel();
      shell.style.overflow = "";
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled || generating || !canSubmit) return;
    onSubmit();
    textareaRef.current?.focus({ preventScroll: true });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    if (event.key !== "Enter" || event.repeat) return;
    // Shift+Enter keeps the native newline; a software keyboard sends Enter with
    // an empty code and must also insert a newline instead of submitting.
    if (event.shiftKey || event.nativeEvent.code === "") return;
    const submitShortcut = event.metaKey || event.ctrlKey;
    if (submitShortcut) {
      if (generating || disabled || !canSubmit) return;
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
      return;
    }
    if (event.altKey || disabled || !canSubmit) return;
    if (generating) {
      if (!onQueueAdd) return;
      event.preventDefault();
      onQueueAdd();
      return;
    }
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  };

  return (
    <form
      aria-busy={generating ? true : undefined}
      data-state={state}
      onSubmit={handleSubmit}
      className={cn("pointer-events-none flex w-full min-w-0 flex-col", className)}
    >
      <label htmlFor={textareaId} className="sr-only">
        {label}
      </label>

      <div
        ref={shellRef}
        data-part="shell"
        data-multiline={multiline ? "true" : undefined}
        data-disabled={disabled ? true : undefined}
        className={cn(
          "pointer-events-auto rounded-3xl border bg-surface-default px-3 py-2.5",
          "has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-focus-ring",
          error ? "border-error-base" : "border-border-control",
          disabled && "opacity-50",
        )}
      >
        <div ref={contentRef} data-part="shell-content" className="flex flex-none flex-col gap-2">
          {queued.length > 0 ? (
            <ul aria-label={queueLabel} data-part="queue" className="flex flex-col gap-0.5">
              {queued.map((item) => {
                const attachmentLabels = item.attachments
                  ?.map((attachment) => attachment.label)
                  .join(" · ");

                return (
                  <li key={item.id} className="flex min-w-0 items-center gap-2 px-1 py-0.5">
                    <div className="flex min-w-0 flex-1 flex-col">
                      {item.text ? (
                        <span className="truncate text-label-sm text-content-primary">
                          {item.text}
                        </span>
                      ) : null}
                      {attachmentLabels ? (
                        <span className="flex min-w-0 items-center gap-1 text-caption text-content-secondary">
                          <PaperclipIcon className="size-3 shrink-0" />
                          <span className="truncate">{attachmentLabels}</span>
                        </span>
                      ) : null}
                    </div>
                    {onQueueEdit || onQueueSteer || onQueueRemove ? (
                      <div className="flex shrink-0 items-center gap-0.5">
                        {onQueueEdit ? (
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <IconButton
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  label={editLabel}
                                  onClick={() => onQueueEdit(item.id)}
                                  className="size-7 text-content-secondary pointer-coarse:size-8"
                                />
                              }
                            >
                              <EditIcon className="size-3.5" />
                            </TooltipTrigger>
                            <TooltipContent>{editLabel}</TooltipContent>
                          </Tooltip>
                        ) : null}
                        {onQueueSteer ? (
                          <Button
                            type="button"
                            variant="text"
                            size="xs"
                            className="pointer-coarse:h-8"
                            onClick={() => onQueueSteer(item.id)}
                          >
                            {steerLabel}
                          </Button>
                        ) : null}
                        {onQueueRemove ? (
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <IconButton
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  label={removeLabel}
                                  onClick={() => onQueueRemove(item.id)}
                                  className="size-7 text-content-secondary pointer-coarse:size-8"
                                />
                              }
                            >
                              <RemoveIcon className="size-3.5" />
                            </TooltipTrigger>
                            <TooltipContent>{removeLabel}</TooltipContent>
                          </Tooltip>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : null}

          {attachments.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {attachments.map((attachment) => (
                <Chip
                  key={attachment.id}
                  className="motion-safe:animate-chat-row-in"
                  onRemove={
                    onRemoveAttachment ? () => onRemoveAttachment(attachment.id) : undefined
                  }
                  removeLabel={`Remove ${attachment.label}`}
                >
                  {attachment.label}
                </Chip>
              ))}
            </div>
          ) : null}

          <div data-part="input-row" className="min-w-0">
            {leading ? (
              <div data-part="leading" className="flex min-w-0 items-center gap-1">
                {leading}
              </div>
            ) : null}
            <textarea
              ref={textareaRef}
              id={textareaId}
              value={value}
              onChange={(event) => onValueChange(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              className={cn(
                "block max-h-52 min-h-10 w-full resize-none overflow-y-auto bg-transparent px-1 py-2 text-body-lg pointer-fine:text-body-md pointer-coarse:min-h-14 pointer-coarse:py-4 text-content-primary outline-none placeholder:text-content-secondary",
                "field-sizing-content disabled:cursor-not-allowed",
              )}
            />

            <div data-part="toolbar-row" className="flex min-w-0 items-center justify-end gap-1">
              {toolbar ? (
                <div data-part="toolbar" className="min-w-10 flex-1 overflow-x-auto">
                  {toolbar}
                </div>
              ) : null}
              {toolbarEnd ? (
                <div className="flex min-w-0 items-center gap-1">{toolbarEnd}</div>
              ) : null}
              <IconButton
                type={generating ? "button" : "submit"}
                label={generating ? stopLabel : submitLabel}
                variant="filled"
                size="sm"
                disabled={sendDisabled}
                className={cn(
                  sendDisabled &&
                    "disabled:bg-surface-muted disabled:text-content-navigation disabled:opacity-100",
                )}
                onMouseDown={(event) => event.preventDefault()}
                onClick={
                  generating
                    ? (event) => {
                        // The same element becomes type="submit" as the state flips
                        // to idle; prevent the click default so stopping cannot submit.
                        event.preventDefault();
                        onStop?.();
                      }
                    : undefined
                }
              >
                <span
                  aria-hidden="true"
                  className="relative flex size-4 items-center justify-center"
                >
                  <SendIcon
                    className={cn(
                      ICON_TRANSITION,
                      generating ? "scale-50 opacity-0" : "scale-100 opacity-100",
                    )}
                  />
                  <StopIcon
                    className={cn(
                      ICON_TRANSITION,
                      generating ? "scale-100 opacity-100" : "scale-50 opacity-0",
                    )}
                  />
                </span>
              </IconButton>
            </div>
          </div>

          {keyboardHint ? (
            <p id={hintId} className="sr-only">
              {keyboardHint}
            </p>
          ) : null}
          {showQueueHint ? (
            <p id={queueHintId} className="sr-only">
              {queuedAddLabel}
            </p>
          ) : null}
        </div>
      </div>

      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-body-sm text-error-base">
          {error}
        </p>
      ) : null}
    </form>
  );
}
