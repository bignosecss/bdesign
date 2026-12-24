"use client";

import { Button } from "@pterosaurscannotfly/bdesign-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type CopyState = "idle" | "copied" | "failed";

/** Page-wide last message; VoiceOver skips identical consecutive live-region text. */
let lastAnnouncement = "";

/**
 * Copies `text` with the Async Clipboard API and reports success or failure in a
 * visible role="status" bubble outside the button. The icon swaps as a non-color
 * cue, repeated clicks restart the timer instead of disabling the button, and the
 * caller's aria-label includes the visible label so "label in name" holds.
 */
export function CopyButton({
  text,
  label = "复制",
  ariaLabel,
  timeout = 2000,
  variant = "text",
  size = "sm",
  className,
}: {
  text: string;
  label?: string;
  ariaLabel?: string;
  timeout?: number;
  variant?: "filled" | "tonal" | "text" | "outlined" | "ghost";
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const [state, setState] = useState<CopyState>("idle");
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleCopy() {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    let message = ok ? "已复制" : "复制失败";
    if (message === lastAnnouncement) message += "\u00A0";
    lastAnnouncement = message;
    setState(ok ? "copied" : "failed");
    setAnnouncement(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setState("idle");
      setAnnouncement("");
    }, timeout);
  }

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handleCopy}
        aria-label={ariaLabel}
        className="gap-1.5"
      >
        {state === "copied" ? (
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
            <path
              d="M3.5 8.5l3 3 6-6.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
            <rect
              x="5.5"
              y="5.5"
              width="7"
              height="8"
              rx="1.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path
              d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
        )}
        <span>{label}</span>
      </Button>
      <span
        role="status"
        className={cn(
          "min-w-14 text-right text-caption",
          state === "failed" ? "text-error-base" : "text-accent-text",
        )}
      >
        {announcement}
      </span>
    </span>
  );
}
