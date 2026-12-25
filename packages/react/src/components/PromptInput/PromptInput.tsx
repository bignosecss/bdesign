"use client";

import { useId, type FormEvent } from "react";
import { cn } from "../../lib/cn";
import { Chip } from "../Chip/Chip";
import { IconButton } from "../IconButton/IconButton";
import { Input } from "../Input/Input";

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
/* PromptInput                                                               */
/* -------------------------------------------------------------------------- */

export type PromptInputAttachment = {
  /** Stable attachment identifier passed to `onRemoveAttachment`. */
  id: string;
  /** Visible chip label. */
  label: string;
};

export type PromptInputProps = {
  /** Visible-to-assistive-tech label for the input. Required. */
  label: string;
  /** Controlled input value. */
  value: string;
  /** Called with the next input value on every edit. */
  onValueChange: (value: string) => void;
  /** Called when the form submits non-empty, non-whitespace text while idle. */
  onSubmit: () => void;
  /** Called when the stop button is pressed while generating. */
  onStop?: () => void;
  /** Composer state; generating swaps send for stop and marks the form busy. Defaults to "idle". */
  state?: "idle" | "generating";
  /** Removable attachments shown as Chips above the input. */
  attachments?: PromptInputAttachment[];
  /** Called with the attachment id when its remove button is pressed. */
  onRemoveAttachment?: (id: string) => void;
  /** Input placeholder text. Defaults to "Ask a question or make a change". */
  placeholder?: string;
  /** Accessible label of the send button. Defaults to "Send". */
  submitLabel?: string;
  /** Accessible label of the stop button. Defaults to "Stop generating". */
  stopLabel?: string;
  /** Extra classes merged onto the form. */
  className?: string;
};

const COMPOSER_STATE_CLASSES: Record<NonNullable<PromptInputProps["state"]>, string> = {
  idle: "",
  generating: "",
};

/** Controlled composer: published Input, removable Chip attachments, IconButton send/stop. */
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
  className,
}: PromptInputProps) {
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
