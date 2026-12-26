"use client";

import type { Ref } from "react";
import { cn } from "../../lib/cn";
import { Trace } from "../Trace/Trace";

function GlobeIcon({ className }: { className?: string }) {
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
      <path d="M2.5 8h11" />
      <path d="M8 2.5c1.7 1.5 2.5 3.3 2.5 5.5s-.8 4-2.5 5.5" />
      <path d="M8 2.5C6.3 4 5.5 5.8 5.5 8s.8 4 2.5 5.5" />
    </svg>
  );
}

export type SourceItem = {
  /** Stable item key. */
  id: string;
  /** Source title shown as the link text. */
  title: string;
  /** Source domain shown under the title. */
  domain: string;
  /** Destination URL opened by the link. */
  href: string;
};

export type SourcesProps = {
  /** Accessible name of the ordered source list. Required. */
  label: string;
  /** Visible heading for the collapsible Trace line. Defaults to "Used N sources". */
  heading?: string;
  /** Visible count label shown beside a custom heading. Defaults to "N source(s)". */
  summary?: string;
  /** Cited sources in citation order; the rendered list is empty when items is empty. */
  items: SourceItem[];
  /** Start expanded when uncontrolled. Defaults to false. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Called when the Trace trigger requests an expand or collapse. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes merged onto the Sources wrapper. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * A collapsible Trace line for cited sources. The collapsed row shows the
 * heading or "Used N sources" with a globe icon and count; expanding lists
 * keyboard-reachable links in citation order, each with its title and domain.
 * Renders nothing when there are no cited sources.
 */
export function Sources({
  label,
  heading,
  summary,
  items,
  defaultOpen,
  open,
  onOpenChange,
  className,
  ref,
}: SourcesProps) {
  if (items.length === 0) return null;

  const count = items.length;
  const defaultCount = `${count} ${count === 1 ? "source" : "sources"}`;
  const countLabel = summary ?? defaultCount;

  return (
    <div ref={ref} data-sources="" className={cn("w-full min-w-0", className)}>
      <Trace
        title={heading ?? `Used ${defaultCount}`}
        status="done"
        icon={<GlobeIcon className="size-4" />}
        meta={heading ? countLabel : undefined}
        defaultOpen={defaultOpen}
        open={open}
        onOpenChange={onOpenChange}
      >
        <ol aria-label={label} className="flex flex-col gap-2">
          {items.map((item, index) => (
            <li key={item.id} data-source={item.id} className="flex min-w-0 items-start gap-2">
              <span
                aria-hidden="true"
                className="w-4 shrink-0 pt-0.5 text-right font-mono text-caption tabular-nums text-content-tertiary"
              >
                {index + 1}.
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <a
                  href={item.href}
                  className="min-w-0 rounded-sm text-label-md font-medium text-content-primary underline decoration-border-strong underline-offset-2 wrap-anywhere hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  {item.title}
                </a>
                <span className="min-w-0 font-mono text-caption text-content-secondary wrap-anywhere">
                  {item.domain}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Trace>
    </div>
  );
}
