"use client";

import { IconButton } from "@bignosecss/bdesign-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const ORDER = ["system", "light", "dark"] as const;
type Mode = (typeof ORDER)[number];

const LABELS: Record<Mode, string> = {
  system: "跟随系统",
  light: "浅色",
  dark: "深色",
};

function nextMode(mode: Mode): Mode {
  return ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length] ?? "system";
}

/** Cycles system → light → dark. The site starts on `system`, matching the OS setting. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const mode: Mode = mounted && ORDER.includes(theme as Mode) ? (theme as Mode) : "system";
  const label = LABELS[mode];

  return (
    <IconButton
      label={`主题：${label}。点击切换为${LABELS[nextMode(mode)]}。`}
      variant="ghost"
      size="sm"
      onClick={() => setTheme(nextMode(mode))}
    >
      {mode === "system" ? (
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
          <circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 4a6 6 0 0 1 0 12z" fill="currentColor" />
        </svg>
      ) : mode === "dark" ? (
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
          <path
            d="M15.5 12.2A6.5 6.5 0 1 1 7.8 4.5a5.2 5.2 0 0 0 7.7 7.7z"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
          <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <path
            d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6L16 16M16 4l-1.4 1.4M5.4 14.6L4 16"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )}
    </IconButton>
  );
}
