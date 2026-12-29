"use client";

import { useId, useState, type KeyboardEvent, type Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button/Button";
import { Menu, MenuTrigger, MenuContent, MenuRadioGroup, MenuRadioItem } from "../Menu/Menu";

/** Runtime permission modes understood by an agent runtime. */
export type PermissionModeId = "approval-required" | "auto-accept-edits" | "auto" | "full-access";

export type PermissionModeOption = {
  /** Stable mode id; also selects the built-in mode icon. */
  id: PermissionModeId;
  /** Short visible mode name and accessible name of the segmented option. */
  label: string;
  /** Explanation shown under the segmented toggle and exposed as its description. */
  description: string;
  /** Why the mode cannot be chosen; disables the option and replaces the description. */
  disabledReason?: string;
};

export type PermissionModeProps = {
  /** Accessible name of the trigger, menu and radio group. Required. */
  label: string;
  /** Modes offered in the segmented toggle; at least one option enables the trigger. */
  modes: readonly PermissionModeOption[];
  /** Selected mode id; controlled. */
  mode: PermissionModeId;
  /** Called with the chosen mode id. The component never stores selection locally. */
  onModeChange: (mode: PermissionModeId) => void;
  /** Visible menu heading. Defaults to "Permissions". */
  title?: string;
  /** Disable the trigger and prevent opening the menu. Defaults to false. */
  disabled?: boolean;
  /** Extra classes merged onto the trigger button. */
  className?: string;
  ref?: Ref<HTMLButtonElement>;
};

function LockIcon({ className }: { className?: string }) {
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
      <rect x="3.5" y="7.5" width="9" height="6" rx="1.5" />
      <path d="M5.5 7.5V5.5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}

function EditIcon({ className }: { className?: string }) {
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
      <path d="M11 2.5l2.5 2.5-8 8L3 13l.5-2.5 8-8z" />
      <path d="M9.5 4l2.5 2.5" />
    </svg>
  );
}

function ShieldCheckIcon({ className }: { className?: string }) {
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
      <path d="M8 1.8 13 3.6v4.1c0 3.1-2.1 5.4-5 6.5-2.9-1.1-5-3.4-5-6.5V3.6L8 1.8Z" />
      <path d="m5.8 8 1.6 1.6 2.8-3.1" />
    </svg>
  );
}

function ShieldOffIcon({ className }: { className?: string }) {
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
      <path d="M8 1.8 13 3.6v4.1c0 3.1-2.1 5.4-5 6.5-2.9-1.1-5-3.4-5-6.5V3.6L8 1.8Z" />
      <path d="M3.2 2.8 12.8 13.2" />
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
      <path d="m4 10 4-4 4 4" />
    </svg>
  );
}

function ModeIcon({ mode, className }: { mode: PermissionModeId; className?: string }) {
  if (mode === "auto-accept-edits") return <EditIcon className={className} />;
  if (mode === "auto") return <ShieldCheckIcon className={className} />;
  if (mode === "full-access") return <ShieldOffIcon className={className} />;
  return <LockIcon className={className} />;
}

/**
 * Controlled permission mode picker for a composer toolbar. The trigger shows
 * the current mode icon and name; the menu presents modes as a pill segmented
 * radio group whose hovered or focused option previews its name and
 * description (or disabled reason) below. Picking a mode calls onModeChange and
 * closes the menu; arrow keys move along the row while Enter still picks.
 */
export function PermissionMode({
  label,
  modes,
  mode,
  onModeChange,
  title = "Permissions",
  disabled = false,
  className,
  ref,
}: PermissionModeProps) {
  const descriptionId = useId();
  const [previewMode, setPreviewMode] = useState<PermissionModeId | null>(null);
  const current = modes.find((option) => option.id === mode) ?? modes[0];
  const shown = modes.find((option) => option.id === (previewMode ?? mode)) ?? current;
  const triggerDisabled = disabled || modes.length === 0;

  const handleGroupKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
    ).filter(
      (item) =>
        !item.hasAttribute("disabled") &&
        item.getAttribute("aria-disabled") !== "true" &&
        !item.hasAttribute("data-disabled"),
    );
    const index = items.findIndex((item) => item === document.activeElement);
    if (index < 0) return;
    const next = items[index + (event.key === "ArrowRight" ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    next.focus();
  };

  return (
    <Menu
      disabled={triggerDisabled}
      onOpenChange={(open) => {
        if (!open) setPreviewMode(null);
      }}
    >
      <MenuTrigger
        ref={ref}
        disabled={triggerDisabled}
        aria-label={`${label}: ${current?.label ?? mode}`}
        render={
          <Button
            variant="ghost"
            size="sm"
            disabled={triggerDisabled}
            className={cn("max-w-full gap-1.5", className)}
          />
        }
      >
        {current ? (
          <ModeIcon mode={current.id} className="size-3.5 shrink-0 text-content-secondary" />
        ) : null}
        <span className="min-w-0 truncate">{current?.label ?? mode}</span>
        <ChevronIcon className="size-3 shrink-0 text-content-secondary" />
      </MenuTrigger>
      <MenuContent
        aria-label={label}
        align="start"
        collisionPadding={8}
        className="w-72 max-w-[min(18rem,calc(100vw-1rem))] p-2"
      >
        <div data-permission-mode-menu="" className="grid gap-1.5">
          {title ? <span className="px-1 text-label-sm text-content-tertiary">{title}</span> : null}
          <MenuRadioGroup
            aria-label={label}
            value={mode}
            onValueChange={(value) => {
              if (typeof value === "string" && value !== mode) {
                onModeChange(value as PermissionModeId);
              }
            }}
            onKeyDown={handleGroupKeyDown}
            className="grid auto-cols-fr grid-flow-col gap-0.5 rounded-full bg-surface-muted p-0.5"
          >
            {modes.map((option) => (
              <MenuRadioItem
                key={option.id}
                value={option.id}
                disabled={option.disabledReason !== undefined}
                closeOnClick
                aria-label={option.label}
                aria-describedby={`${descriptionId}-${option.id}`}
                onPointerEnter={() => setPreviewMode(option.id)}
                onPointerLeave={() => setPreviewMode(null)}
                onFocus={() => setPreviewMode(option.id)}
                onBlur={() => setPreviewMode(null)}
                className="h-7 min-w-0 justify-center rounded-full px-2 text-label-sm text-content-secondary data-[highlighted]:bg-surface-default data-[highlighted]:text-content-primary data-[checked]:bg-surface-default data-[checked]:text-content-primary data-[checked]:shadow-sm data-[disabled]:opacity-50"
              >
                <ModeIcon mode={option.id} className="size-3.5 shrink-0" />
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
          {modes.map((option) => (
            <span key={option.id} id={`${descriptionId}-${option.id}`} className="sr-only">
              {option.disabledReason ?? option.description}
            </span>
          ))}
          <div className="grid gap-0.5" aria-hidden="true">
            <span className="text-label-sm text-content-primary">{shown?.label ?? ""}</span>
            <span className="min-h-8 text-body-sm text-content-secondary">
              {shown ? (shown.disabledReason ?? shown.description) : ""}
            </span>
          </div>
        </div>
      </MenuContent>
    </Menu>
  );
}
