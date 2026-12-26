"use client";

import {
  useEffect,
  useId,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";
import { Chip } from "../Chip/Chip";
import { IconButton } from "../IconButton/IconButton";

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

/* -------------------------------------------------------------------------- */
/* PromptInput                                                                */
/* -------------------------------------------------------------------------- */

export type PromptInputAttachment = {
  /** Stable attachment identifier passed to `onRemoveAttachment`. */
  id: string;
  /** Visible chip label. */
  label: string;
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
  /** Toolbar controls rendered in the footer row before the send or stop button. */
  toolbar?: ReactNode;
  /** Validation message rendered below the shell with role="alert"; marks the textarea invalid. */
  error?: string;
  /** Disables the textarea and primary action, marks the shell disabled and fades it. */
  disabled?: boolean;
  /** Extra classes merged onto the form. */
  className?: string;
};

const DEFAULT_KEYBOARD_HINT = "Press Enter to send, Shift+Enter for a new line.";

const ICON_TRANSITION =
  "absolute size-4 transition-[opacity,scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";

/**
 * Controlled composer shell: an auto-growing native textarea, removable Chip
 * attachments, a bottom toolbar slot and one filled IconButton that swaps send
 * for stop while generating. Enter submits sendable drafts when idle; the
 * height grows with content without animating and caps at 208px.
 */
export function PromptInput({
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
  keyboardHint = DEFAULT_KEYBOARD_HINT,
  toolbar,
  error,
  disabled = false,
  className,
}: PromptInputProps) {
  const textareaId = useId();
  const hintId = `${textareaId}-hint`;
  const errorId = `${textareaId}-error`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const generating = state === "generating";
  const canSubmit = value.trim().length > 0 || attachments.length > 0;
  const sendDisabled = disabled || (generating ? !onStop : !canSubmit);
  const describedBy =
    [keyboardHint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;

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
    } else if (event.altKey || generating || disabled || !canSubmit) {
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
      className={cn("flex w-full min-w-0 flex-col", className)}
    >
      <label htmlFor={textareaId} className="sr-only">
        {label}
      </label>

      <div
        data-part="shell"
        data-disabled={disabled ? true : undefined}
        className={cn(
          "flex flex-col gap-1.5 rounded-2xl border bg-surface-default p-2",
          "has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-focus-ring",
          error ? "border-error-base" : "border-border-control",
          disabled && "opacity-50",
        )}
      >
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
            "block max-h-52 min-h-14 w-full resize-none overflow-y-auto bg-transparent px-1 py-1 text-body-lg pointer-fine:text-body-md text-content-primary outline-none placeholder:text-content-secondary sm:min-h-12",
            "field-sizing-content disabled:cursor-not-allowed",
          )}
        />

        <div className="flex min-w-0 items-center gap-1">
          <div className="min-w-0 flex-1 overflow-x-auto">{toolbar}</div>
          <IconButton
            type={generating ? "button" : "submit"}
            label={generating ? stopLabel : submitLabel}
            variant="filled"
            size="sm"
            disabled={sendDisabled}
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
            <span aria-hidden="true" className="relative flex size-4 items-center justify-center">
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

        {keyboardHint ? (
          <p id={hintId} className="sr-only">
            {keyboardHint}
          </p>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-body-sm text-error-base">
          {error}
        </p>
      ) : null}
    </form>
  );
}
