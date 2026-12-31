"use client";

import { useEffect, useState, type Ref } from "react";
import { cn } from "./cn";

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

export function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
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

function ClockIcon({ className }: { className?: string }) {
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
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 5v3.25l2.25 1.25" />
    </svg>
  );
}

function AlertIcon({ className }: { className?: string }) {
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
      <path d="M8 2.5 14 13.5H2L8 2.5Z" />
      <path d="M8 6.25v3.5" />
      <path d="M8 11.75h.01" />
    </svg>
  );
}

const STATUS_TONE: Record<ToolStatus, string> = {
  queued: "text-content-tertiary",
  running: "text-content-secondary",
  done: "text-content-tertiary",
  error: "text-error-base",
};

/**
 * A bare 16px status glyph: clock while queued, spinning arc while running,
 * check when done, or alert triangle on error. Under reduced motion the
 * running arc stays visible but stops spinning; callers pair the mark with a
 * screen-reader status word so the state never depends on motion alone.
 */
export function ToolStatusMark({ status, className }: { status: ToolStatus; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-tool-status-mark=""
      data-status={status}
      className={cn(
        "flex size-4 shrink-0 items-center justify-center",
        STATUS_TONE[status],
        className,
      )}
    >
      {status === "queued" ? <ClockIcon className="size-4" /> : null}
      {status === "running" ? (
        <SpinnerIcon className="size-4 motion-safe:animate-chat-spin motion-reduce:animate-none" />
      ) : null}
      {status === "done" ? <CheckIcon className="size-4" /> : null}
      {status === "error" ? <AlertIcon className="size-4" /> : null}
    </span>
  );
}
