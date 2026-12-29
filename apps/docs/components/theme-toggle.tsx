"use client";

import { HoverCard, HoverCardTrigger, HoverCardContent } from "@bdesign-react/HoverCard";
import { IconButton } from "@bdesign-react/IconButton";
import { useTheme } from "next-themes";
import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import { formatMessage } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";

const MODES = ["system", "light", "dark"] as const;
type Mode = (typeof MODES)[number];

/** Short open delay keeps the header control responsive; the close delay lets the pointer travel into the card. */
const OPEN_DELAY = 180;
const CLOSE_DELAY = 220;

function ModeIcon({ mode }: { mode: Mode }) {
  if (mode === "system") {
    return (
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0">
        <circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 4a6 6 0 0 1 0 12z" fill="currentColor" />
      </svg>
    );
  }
  if (mode === "dark") {
    return (
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0">
        <path
          d="M15.5 12.2A6.5 6.5 0 1 1 7.8 4.5a5.2 5.2 0 0 0 7.7 7.7z"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0">
      <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path
        d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6L16 16M16 4l-1.4 1.4M5.4 14.6L4 16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Header theme control. The trigger icon reflects the current mode (system
 * half-circle, light sun, dark moon) and hovering, focusing or clicking it
 * opens a card with three native radio options that call `setTheme`
 * immediately. Arrows move and select, Space selects natively, and Enter
 * selects a focused radio as an extra convenience. The site starts on
 * `system`, matching the OS setting; SSR renders the system state and the
 * stored theme is reflected after mount.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const locale = useLocale();
  const ui = getUi(locale);
  const [mounted, setMounted] = useState(false);
  const titleId = useId();

  useEffect(() => setMounted(true), []);

  const mode: Mode = mounted && MODES.includes(theme as Mode) ? (theme as Mode) : "system";
  const labels: Record<Mode, string> = {
    system: ui.theme.system,
    light: ui.theme.light,
    dark: ui.theme.dark,
  };

  const handleGroupKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" || event.defaultPrevented || event.nativeEvent.isComposing) return;
    const radio = event.target;
    if (!(radio instanceof HTMLInputElement) || radio.type !== "radio") return;
    if (!MODES.includes(radio.value as Mode)) return;
    event.preventDefault();
    setTheme(radio.value as Mode);
  };

  return (
    <HoverCard>
      <HoverCardTrigger
        render={
          <IconButton
            label={formatMessage(ui.theme.triggerAria, { mode: labels[mode] })}
            variant="ghost"
            size="sm"
          />
        }
        delay={OPEN_DELAY}
        closeDelay={CLOSE_DELAY}
      >
        <ModeIcon mode={mode} />
      </HoverCardTrigger>
      <HoverCardContent side="bottom" align="end" sideOffset={8} className="w-56">
        <div
          role="radiogroup"
          aria-labelledby={titleId}
          onKeyDown={handleGroupKeyDown}
          className="flex flex-col gap-0.5"
        >
          <span id={titleId} className="px-2.5 pt-1.5 pb-1 text-label-sm text-content-secondary">
            {ui.theme.title}
          </span>
          {MODES.map((option) => {
            const selected = mode === option;
            return (
              <label
                key={option}
                className={cn(
                  "flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-2.5 text-label-md transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring",
                  selected
                    ? "bg-accent-container text-accent-container-foreground"
                    : "text-content-primary hover:bg-surface-raised",
                )}
              >
                <input
                  type="radio"
                  name="theme"
                  value={option}
                  checked={selected}
                  onChange={() => setTheme(option)}
                  className="sr-only"
                />
                <ModeIcon mode={option} />
                <span className="min-w-0 flex-1">{labels[option]}</span>
                {selected ? <CheckIcon /> : null}
              </label>
            );
          })}
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
