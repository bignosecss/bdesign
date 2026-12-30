"use client";

import { IconButton } from "@bdesign-react/IconButton";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
  MenuTrigger,
} from "@bdesign-react/Menu";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { getUi } from "@/lib/content/ui";
import { formatMessage, type Locale } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";

const MODES = ["system", "light", "dark"] as const;
type Mode = (typeof MODES)[number];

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

/**
 * Header theme menu. The trigger icon reflects the current mode (system
 * half-circle, light sun, dark moon). Clicking or pressing Enter, Space or
 * ArrowDown opens a menu whose three radio items call `setTheme` immediately
 * and show the selected mode with accent text and a check. The site starts
 * on `system`, matching the OS setting; SSR renders the system state and the
 * stored theme is reflected after mount.
 */
export function ThemeToggle({ locale: localeProp }: { locale?: Locale } = {}) {
  const { theme, setTheme } = useTheme();
  const pathnameLocale = useLocale();
  const locale = localeProp ?? pathnameLocale;
  const ui = getUi(locale);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const mode: Mode = mounted && MODES.includes(theme as Mode) ? (theme as Mode) : "system";
  const labels: Record<Mode, string> = {
    system: ui.theme.system,
    light: ui.theme.light,
    dark: ui.theme.dark,
  };

  return (
    <Menu>
      <MenuTrigger
        render={
          <IconButton
            label={formatMessage(ui.theme.triggerAria, { mode: labels[mode] })}
            variant="ghost"
            size="sm"
          />
        }
      >
        <ModeIcon mode={mode} />
      </MenuTrigger>
      <MenuContent side="bottom" align="end" sideOffset={8} collisionPadding={8}>
        <MenuGroup>
          <MenuGroupLabel>{ui.theme.title}</MenuGroupLabel>
          <MenuRadioGroup
            value={mode}
            onValueChange={(next) => {
              if (typeof next === "string" && MODES.includes(next as Mode)) {
                setTheme(next as Mode);
              }
            }}
          >
            {MODES.map((option) => {
              const selected = mode === option;
              return (
                <MenuRadioItem
                  key={option}
                  value={option}
                  className={selected ? "text-accent-text" : undefined}
                >
                  <ModeIcon mode={option} />
                  <span className="min-w-0 flex-1">{labels[option]}</span>
                  <MenuRadioItemIndicator />
                </MenuRadioItem>
              );
            })}
          </MenuRadioGroup>
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}
