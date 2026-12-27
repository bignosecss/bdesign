"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";

export type TestResultStatus = "passed" | "failed" | "skipped" | "running" | "queued";

export type TestResultItem = {
  /** Stable item key. */
  id: string;
  /** Test or file name. */
  name: string;
  /** Result state. Defaults to "queued". */
  status?: TestResultStatus;
  /** Optional trailing duration, e.g. "12ms". */
  duration?: string;
  /** Optional failure output shown below the failed row. */
  failure?: ReactNode;
};

export type TestResultsProps = {
  /** Accessible name of the results list. Required. */
  label: string;
  /** Optional visible heading above the list. */
  heading?: string;
  /** Optional visible summary, e.g. "2 passed · 1 failed". */
  summary?: string;
  /** Optional trailing action, such as a rerun Button. */
  action?: ReactNode;
  /** Ordered test rows. */
  items: TestResultItem[];
  /** Localized status words used for screen readers and labels. */
  labels?: Partial<Record<TestResultStatus, string>>;
  /** Extra classes merged onto the wrapper. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const DEFAULT_LABELS: Record<TestResultStatus, string> = {
  passed: "Passed",
  failed: "Failed",
  skipped: "Skipped",
  running: "Running",
  queued: "Queued",
};

function iconTone(status: TestResultStatus) {
  if (status === "passed") return "text-success-base";
  if (status === "failed") return "text-error-base";
  if (status === "running") return "text-content-secondary";
  return "text-content-tertiary";
}

function StatusIcon({ status }: { status: TestResultStatus }) {
  const className = cn("size-4", iconTone(status));
  if (status === "passed") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <path d="m3.5 8.5 3 3 6-6.5" />
      </svg>
    );
  }
  if (status === "failed") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        aria-hidden="true"
        className={className}
      >
        <path d="m4.5 4.5 7 7m0-7-7 7" />
      </svg>
    );
  }
  if (status === "skipped") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        aria-hidden="true"
        className={className}
      >
        <path d="M4 8h8" />
      </svg>
    );
  }
  if (status === "running") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        aria-hidden="true"
        className={cn(className, "motion-safe:animate-chat-spin motion-reduce:animate-none")}
      >
        <path d="M8 2.5a5.5 5.5 0 1 0 5.5 5.5" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="10" height="10" rx="2" />
      <path d="M8 5v3l2 1.5" />
    </svg>
  );
}

/**
 * A flat ordered list of test results with optional heading, summary and
 * rerun action. Each row pairs a bare status icon and screen-reader status
 * word with the test name, duration and optional failure output.
 */
export function TestResults({
  label,
  heading,
  summary,
  action,
  items,
  labels,
  className,
  ref,
}: TestResultsProps) {
  const statusLabels = { ...DEFAULT_LABELS, ...labels };

  return (
    <div ref={ref} data-test-results="" className={cn("w-full min-w-0", className)}>
      {heading || summary || action ? (
        <div className="mb-1 flex min-h-7 min-w-0 items-center gap-2">
          {heading ? (
            <p className="min-w-0 shrink-0 text-label-sm text-content-primary">{heading}</p>
          ) : null}
          {summary ? (
            <p className="min-w-0 flex-1 truncate text-caption text-content-secondary">{summary}</p>
          ) : (
            <span className="min-w-0 flex-1" />
          )}
          {action ? <span className="shrink-0">{action}</span> : null}
        </div>
      ) : null}
      <ul aria-label={label} className="flex flex-col gap-1">
        {items.map((item) => {
          const status = item.status ?? "queued";
          const statusLabel = statusLabels[status];
          return (
            <li
              key={item.id}
              data-test-result={item.id}
              data-status={status}
              className="flex min-h-7 min-w-0 flex-col gap-1 rounded-md py-1"
            >
              <div className="flex min-w-0 items-start gap-2">
                <span className="flex size-4 shrink-0 items-center justify-center">
                  <StatusIcon status={status} />
                </span>
                <span className="sr-only">{statusLabel}: </span>
                <span
                  className={cn(
                    "min-w-0 flex-1 text-body-sm wrap-anywhere",
                    status === "failed"
                      ? "text-error-base"
                      : status === "queued" || status === "skipped"
                        ? "text-content-secondary"
                        : "text-content-primary",
                  )}
                >
                  {item.name}
                </span>
                {item.duration ? (
                  <span className="shrink-0 font-mono text-caption tabular-nums text-content-tertiary">
                    {item.duration}
                  </span>
                ) : null}
              </div>
              {item.failure ? (
                <div className="ml-6 min-w-0 rounded-md border-l border-error-base pl-2.5 font-mono text-caption text-error-base wrap-anywhere whitespace-pre-wrap">
                  {item.failure}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
