"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { usePrefersReducedMotion } from "../../lib/chat-shared";
import { Dot } from "../Dot/Dot";

export type StatusIndicatorProps = {
  /** Waiting indicator style: dots, shimmer, ticker or phase. */
  variant: "dots" | "shimmer" | "ticker" | "phase";
  /** The status word. Required: a loop alone is not a status. */
  label: string;
  /** Lifecycle state that decides looping and tone. Defaults to "thinking". */
  state?: "thinking" | "working" | "done" | "error";
  /** Extra classes merged onto the status row. */
  className?: string;
};

const STATUS_VARIANT_CLASSES: Record<StatusIndicatorProps["variant"], string> = {
  dots: "",
  shimmer: "",
  ticker: "",
  phase: "",
};

const STATUS_STATE_CLASSES: Record<NonNullable<StatusIndicatorProps["state"]>, string> = {
  thinking: "",
  working: "",
  done: "",
  error: "",
};

function statusTone(state: NonNullable<StatusIndicatorProps["state"]>) {
  if (state === "done") return "success" as const;
  if (state === "error") return "error" as const;
  return "neutral" as const;
}

/**
 * A status word with the loop that fits the wait. Every variant keeps the word
 * visible; under reduced motion the loops stop and the word remains.
 */
export function StatusIndicator({
  variant,
  label,
  state = "thinking",
  className,
}: StatusIndicatorProps) {
  const reducedMotion = usePrefersReducedMotion();
  const looping = state === "thinking" || state === "working";
  const tone = statusTone(state);
  const [previousLabel, setPreviousLabel] = useState<string | null>(null);
  const currentLabelRef = useRef(label);

  useEffect(() => {
    if (label === currentLabelRef.current) return;
    setPreviousLabel(currentLabelRef.current);
    currentLabelRef.current = label;
    if (reducedMotion) setPreviousLabel(null);
  }, [label, reducedMotion]);

  const rootClasses = cn(
    "flex items-center gap-2 text-body-sm text-content-secondary",
    STATUS_VARIANT_CLASSES[variant],
    STATUS_STATE_CLASSES[state],
    className,
  );

  if (variant === "dots") {
    return (
      <p role="status" aria-live={looping ? "off" : "polite"} className={rootClasses}>
        <span className="flex items-center gap-1" aria-hidden="true">
          <Dot
            size="sm"
            tone={tone}
            className={looping ? "motion-safe:animate-chat-typing motion-reduce:animate-none" : ""}
          />
          <Dot
            size="sm"
            tone={tone}
            className={
              looping
                ? "motion-safe:animate-chat-typing motion-reduce:animate-none [animation-delay:var(--motion-typing-dots-delay)]"
                : ""
            }
          />
          <Dot
            size="sm"
            tone={tone}
            className={
              looping
                ? "motion-safe:animate-chat-typing motion-reduce:animate-none [animation-delay:calc(var(--motion-typing-dots-delay)*2)]"
                : ""
            }
          />
        </span>
        <span>{label}</span>
      </p>
    );
  }

  if (variant === "shimmer") {
    return (
      <p role="status" aria-live={looping ? "off" : "polite"} className={rootClasses}>
        <span
          className={cn(
            "text-label-md",
            looping
              ? "bds-chat-shimmer-text motion-safe:animate-chat-shimmer motion-reduce:animate-none"
              : "text-content-secondary",
          )}
        >
          {label}
        </span>
      </p>
    );
  }

  if (variant === "ticker") {
    return (
      <p role="status" aria-live={looping ? "off" : "polite"} className={rootClasses}>
        <Dot
          tone={tone}
          className={looping ? "motion-safe:animate-chat-pulse motion-reduce:animate-none" : ""}
        />
        <span className="tabular-nums">{label}</span>
      </p>
    );
  }

  return (
    <p role="status" aria-live={looping ? "off" : "polite"} className={rootClasses}>
      <Dot
        tone={tone}
        className={looping ? "motion-safe:animate-chat-pulse motion-reduce:animate-none" : ""}
      />
      <span className="relative inline-flex min-w-0">
        {previousLabel ? (
          <span
            key={previousLabel}
            aria-hidden="true"
            onAnimationEnd={() => setPreviousLabel(null)}
            className="absolute inset-0 whitespace-nowrap text-content-secondary motion-safe:animate-chat-phase-out"
          >
            {previousLabel}
          </span>
        ) : null}
        <span
          key={label}
          className="whitespace-nowrap motion-safe:animate-chat-phase-in motion-reduce:animate-none"
        >
          {label}
        </span>
      </span>
    </p>
  );
}
