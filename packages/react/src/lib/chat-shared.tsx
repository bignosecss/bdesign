"use client";

import { useEffect, useState, type ForwardedRef } from "react";
import { cn } from "./cn";
import { Dot } from "../components/Dot/Dot";

/** Tracks the OS reduced-motion preference and updates when it changes. */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

export function assignRef<T>(ref: ForwardedRef<T>, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

export type ToolStatus = "queued" | "running" | "done" | "error";

export const TOOL_STATUS_LABEL: Record<ToolStatus, string> = {
  queued: "Queued",
  running: "Running",
  done: "Done",
  error: "Error",
};

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m3.5 8.3 3 3 6-6.5" />
    </svg>
  );
}

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
      <path
        d="M13.5 8A5.5 5.5 0 0 0 8 2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * A running spinner crossfades into a done check with the swap tokens.
 * Both glyphs are stacked, so no layout property changes.
 */
export function ToolStatusMark({ status }: { status: ToolStatus }) {
  const running = status === "running";
  const done = status === "done";

  return (
    <span
      aria-hidden="true"
      className="relative flex size-3 items-center justify-center text-success-base"
    >
      {status === "queued" || status === "error" ? (
        <Dot tone={status === "error" ? "error" : "neutral"} size="sm" />
      ) : null}
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center text-content-secondary",
          "transition-opacity duration-[var(--motion-swap-out-duration)] ease-[var(--motion-swap-out-timing-function)] motion-reduce:transition-none",
          running ? "opacity-100" : "opacity-0",
        )}
      >
        <SpinnerIcon className="size-3 motion-safe:animate-chat-spin motion-reduce:animate-none" />
      </span>
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center",
          "transition-opacity duration-[var(--motion-swap-in-duration)] ease-[var(--motion-swap-in-timing-function)] motion-reduce:transition-none",
          done ? "opacity-100" : "opacity-0",
        )}
      >
        <CheckIcon className="size-3" />
      </span>
    </span>
  );
}
