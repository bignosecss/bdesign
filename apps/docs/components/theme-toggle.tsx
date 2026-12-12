"use client";

import { IconButton } from "@bignosecss/bdesign-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";
  const label = isDark ? "切换到浅色模式" : "切换到深色模式";

  return (
    <IconButton
      label={label}
      variant="ghost"
      size="sm"
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? (
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
          <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <path
            d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6L16 16M16 4l-1.4 1.4M5.4 14.6L4 16"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
          <path
            d="M15.5 12.2A6.5 6.5 0 1 1 7.8 4.5a5.2 5.2 0 0 0 7.7 7.7z"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </IconButton>
  );
}
