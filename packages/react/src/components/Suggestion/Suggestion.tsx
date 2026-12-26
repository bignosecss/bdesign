"use client";

import type { Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button/Button";

export type SuggestionItem = {
  /** Stable item key. */
  id: string;
  /** Visible button label and accessible name. */
  label: string;
  /** Optional prompt text passed to the caller; the component never sends it itself. */
  prompt?: string;
};

export type SuggestionProps = {
  /** Accessible name of the suggestion list. Required. */
  label: string;
  /** Optional visible heading above the suggestions. */
  title?: string;
  /** Suggestions rendered as full-radius outlined buttons. */
  items: SuggestionItem[];
  /** Called with the picked item when a suggestion is activated. */
  onSelect: (item: SuggestionItem) => void;
  /** Disable every suggestion while the composer is unavailable. */
  disabled?: boolean;
  /** Extra classes merged onto the wrapper. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * Starter prompts or follow-up suggestions rendered as a wrapping list of
 * full-radius outlined buttons. The component is presentational: it reports
 * the picked item and leaves filling or sending the prompt to the caller.
 */
export function Suggestion({
  label,
  title,
  items,
  onSelect,
  disabled = false,
  className,
  ref,
}: SuggestionProps) {
  if (items.length === 0) return null;

  return (
    <div ref={ref} data-suggestion="" className={cn("flex min-w-0 flex-col gap-2", className)}>
      {title ? <p className="text-label-sm text-content-secondary">{title}</p> : null}
      <ul aria-label={label} className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.id} className="min-w-0 max-w-full">
            <Button
              type="button"
              variant="outlined"
              size="sm"
              disabled={disabled}
              onClick={() => onSelect(item)}
              className="max-w-full"
            >
              {item.label}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
