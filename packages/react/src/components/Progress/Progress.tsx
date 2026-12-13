"use client";

import { Progress as Primitive } from "@base-ui-components/react/progress";
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

const PROGRESS_VARIANTS = {
  bar: "",
  ring: "",
} as const;

export type ProgressProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Current value. Always determinate; indeterminate progress is a status word. */
  value: number;
  /** Maximum value. Defaults to 100. */
  max?: number;
  /** Visible and accessible label. Required. */
  label: string;
  /** Bar for linear work, ring for a compact single value. */
  variant?: keyof typeof PROGRESS_VARIANTS;
};

/**
 * A determinate progress indicator. The value is real or the component should
 * not be used; use `ChatStatus` for work with no known duration.
 */
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  { value, max = 100, label, variant = "bar", className, ...props },
  ref,
) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? Math.min(Math.max(value, 0), safeMax) : 0;
  const ratio = safeValue / safeMax;
  const percent = ratio * 100;

  return (
    <Primitive.Root
      ref={ref}
      value={safeValue}
      max={safeMax}
      data-variant={variant}
      className={cn("flex w-full flex-col gap-2 font-sans", PROGRESS_VARIANTS[variant], className)}
      {...props}
    >
      {variant === "bar" ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <Primitive.Label className="text-label-sm text-content-primary">
              {label}
            </Primitive.Label>
            <Primitive.Value className="text-label-sm text-content-secondary tabular-nums" />
          </div>
          <Primitive.Track className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
            <Primitive.Indicator
              data-progress-indicator=""
              className="h-full w-full origin-left rounded-full bg-accent-base transition-[scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none"
              style={{ scale: `${ratio} 1` }}
            />
          </Primitive.Track>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <div className="relative size-16">
            <svg viewBox="0 0 60 60" aria-hidden="true" className="size-full -rotate-90">
              <circle
                cx="30"
                cy="30"
                r="24"
                fill="none"
                strokeWidth="4"
                className="stroke-border-default"
              />
              <circle
                cx="30"
                cy="30"
                r="24"
                fill="none"
                strokeWidth="4"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={100}
                strokeDashoffset={100 - percent}
                className="stroke-accent-base transition-[stroke-dashoffset] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none"
              />
            </svg>
            <Primitive.Value className="absolute inset-0 grid place-items-center text-body-sm text-content-primary tabular-nums" />
          </div>
          <Primitive.Label className="text-caption text-content-secondary">{label}</Primitive.Label>
        </div>
      )}
    </Primitive.Root>
  );
});
