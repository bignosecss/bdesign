"use client";

import type { Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button/Button";
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
  MenuSeparator,
} from "../Menu/Menu";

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

export type ModelOption = {
  /** Stable option id passed to onModelChange. */
  id: string;
  /** Visible option label. */
  label: string;
};

export type EffortOption = {
  /** Stable option id passed to onEffortChange. */
  id: string;
  /** Visible option label. */
  label: string;
};

export type ModelSelectorProps = {
  /** Accessible name for the trigger and menu, e.g. "Model and effort". Required. */
  label: string;
  /** Available models shown in the first radio group. */
  models?: readonly ModelOption[];
  /** Selected model id; controlled. */
  model?: string;
  /** Called with the chosen model id. */
  onModelChange?: (id: string) => void;
  /** Available effort options shown in the second radio group. */
  efforts?: readonly EffortOption[];
  /** Selected effort id; controlled. */
  effort?: string;
  /** Called with the chosen effort id. */
  onEffortChange?: (id: string) => void;
  /** Visible group label for models. Defaults to "Model". */
  modelLabel?: string;
  /** Visible group label for efforts. Defaults to "Effort". */
  effortLabel?: string;
  /** Disable the trigger and prevent opening. Defaults to false. */
  disabled?: boolean;
  /** Extra classes merged onto the trigger button. */
  className?: string;
  ref?: Ref<HTMLButtonElement>;
};

/**
 * Controlled model and effort picker with one combined trigger. When both are
 * shown the trigger reads "Model · Effort" so the PromptInput toolbar keeps a
 * single control; the menu groups model and effort as radio items that keep
 * the menu open while choosing. Selecting calls the matching callback and
 * never stores selection locally.
 */
export function ModelSelector({
  label,
  models,
  model,
  onModelChange,
  efforts,
  effort,
  onEffortChange,
  modelLabel = "Model",
  effortLabel = "Effort",
  disabled = false,
  className,
  ref,
}: ModelSelectorProps) {
  const modelOptions = models ?? [];
  const effortOptions = efforts ?? [];
  const hasModels = modelOptions.length > 0;
  const hasEfforts = effortOptions.length > 0;
  const selectedModel = modelOptions.find((option) => option.id === model)?.label ?? model;
  const selectedEffort = effortOptions.find((option) => option.id === effort)?.label ?? effort;
  const summary = [selectedModel, selectedEffort].filter(Boolean).join(" · ");
  const visible = summary || label;

  return (
    <Menu disabled={disabled}>
      <MenuTrigger
        ref={ref}
        disabled={disabled}
        aria-label={`${label}: ${visible}`}
        render={
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled}
            className={cn(
              "h-10 max-w-full gap-1.5 px-2.5 text-label-md text-content-navigation",
              "hover:text-content-primary focus-visible:text-content-primary",
              className,
            )}
          />
        }
      >
        <span className="min-w-0 truncate">{visible}</span>
        <ChevronIcon className="size-3 shrink-0" />
      </MenuTrigger>
      <MenuContent aria-label={label} align="start" collisionPadding={8} className="min-w-48">
        {hasModels ? (
          <MenuGroup>
            <MenuGroupLabel>{modelLabel}</MenuGroupLabel>
            <MenuRadioGroup
              aria-label={modelLabel}
              value={model ?? ""}
              onValueChange={(next) => {
                if (typeof next === "string") onModelChange?.(next);
              }}
            >
              {modelOptions.map((option) => (
                <MenuRadioItem key={option.id} value={option.id} closeOnClick={false}>
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  <MenuRadioItemIndicator />
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuGroup>
        ) : null}
        {hasModels && hasEfforts ? <MenuSeparator /> : null}
        {hasEfforts ? (
          <MenuGroup>
            <MenuGroupLabel>{effortLabel}</MenuGroupLabel>
            <MenuRadioGroup
              aria-label={effortLabel}
              value={effort ?? ""}
              onValueChange={(next) => {
                if (typeof next === "string") onEffortChange?.(next);
              }}
            >
              {effortOptions.map((option) => (
                <MenuRadioItem key={option.id} value={option.id} closeOnClick={false}>
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  <MenuRadioItemIndicator />
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuGroup>
        ) : null}
      </MenuContent>
    </Menu>
  );
}
