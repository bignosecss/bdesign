"use client";

import type { Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button/Button";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "../HoverCard/HoverCard";
import { Progress } from "../Progress/Progress";

export type ContextBreakdownItem = {
  /** Stable item key. */
  id: string;
  /** Visible breakdown label, e.g. Messages. */
  label: string;
  /** Token count for this part of the prompt. */
  tokens: number;
};

export type ContextProps = {
  /** Accessible name of the usage trigger and card. Required. */
  label: string;
  /** Trigger height on the shared button scale. Defaults to "xs"; use "sm" in a full composer toolbar. */
  size?: "xs" | "sm";
  /** Tokens currently counted against the window. */
  used: number;
  /** Total context window size in tokens. */
  limit: number;
  /** Visible trigger label. Defaults to "Context". */
  title?: string;
  /** Optional token breakdown rows shown in the card, largest listed first by the caller. */
  items?: ContextBreakdownItem[];
  /** Unit shown after token counts. Defaults to "tokens". */
  unit?: string;
  /** Progress bar label inside the card. Defaults to "Context usage". */
  usageLabel?: string;
  /** Accessible name of the breakdown list. Defaults to "Token breakdown". */
  breakdownLabel?: string;
  /** Start the usage card open when uncontrolled. */
  defaultOpen?: boolean;
  /** Extra classes merged onto the wrapper. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

function ContextIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      className="size-3.5 shrink-0"
    >
      <rect x="2.5" y="3" width="11" height="10" rx="2" />
      <path d="M5 6h6M5 8.5h6M5 11h3.5" />
    </svg>
  );
}

function formatCount(value: number) {
  const safe = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  return safe.toLocaleString("en-US");
}

function clampPercent(used: number, limit: number) {
  if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((used / limit) * 100)));
}

/**
 * A compact context-window meter: the trigger shows title and percent used,
 * and a hover or focus card shows the bar plus an optional token breakdown.
 * It never uses a ring or dots; the bar is the same determinate Progress bar
 * used elsewhere and under reduced motion it changes without transition.
 */
export function Context({
  label,
  size = "xs",
  used,
  limit,
  title = "Context",
  items,
  unit = "tokens",
  usageLabel = "Context usage",
  breakdownLabel = "Token breakdown",
  defaultOpen,
  className,
  ref,
}: ContextProps) {
  const percent = clampPercent(used, limit);
  const safeUsed = Number.isFinite(used) && used > 0 ? Math.floor(used) : 0;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 0;
  const rows = items ?? [];

  return (
    <div ref={ref} data-context="" className={cn("inline-flex", className)}>
      <HoverCard defaultOpen={defaultOpen}>
        <HoverCardTrigger
          render={
            <Button
              variant="ghost"
              size={size}
              aria-label={`${label}: ${percent}%`}
              className="gap-1.5 text-label-sm text-content-secondary hover:text-content-primary"
            />
          }
        >
          <ContextIcon />
          <span>{title}</span>
          <span className="tabular-nums text-content-primary">{percent}%</span>
        </HoverCardTrigger>
        <HoverCardContent side="top" align="end" sideOffset={8} className="w-64 p-3">
          <div data-context-card="" role="group" aria-label={label} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-label-sm text-content-primary">{title}</p>
              <p className="tabular-nums text-caption text-content-secondary">
                {formatCount(safeUsed)} / {formatCount(safeLimit)} {unit}
              </p>
            </div>
            <Progress value={safeUsed} max={safeLimit} label={usageLabel} />
            {rows.length > 0 ? (
              <ul aria-label={breakdownLabel} className="flex flex-col gap-1.5">
                {rows.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 text-body-sm"
                  >
                    <span className="min-w-0 truncate text-content-secondary">{item.label}</span>
                    <span className="shrink-0 font-mono text-caption tabular-nums text-content-primary">
                      {formatCount(item.tokens)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}
