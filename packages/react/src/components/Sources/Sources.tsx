"use client";

import type { Ref } from "react";
import { cn } from "../../lib/cn";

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
  /** Optional visible heading above the list. */
  heading?: string;
  /** Cited sources in citation order; the rendered list is empty when items is empty. */
  items: SourceItem[];
  /** Extra classes merged onto the wrapper. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * An accessible ordered list of cited sources paired with InlineCitation:
 * each source is a keyboard-reachable link showing its title and domain in the
 * same order as the citation numbers in the answer. Renders nothing when
 * there are no cited sources.
 */
export function Sources({ label, heading, items, className, ref }: SourcesProps) {
  if (items.length === 0) return null;

  return (
    <div ref={ref} data-sources="" className={cn("flex min-w-0 flex-col gap-2", className)}>
      {heading ? (
        <h3 className="text-label-md font-semibold text-content-primary">{heading}</h3>
      ) : null}
      <ol aria-label={label} className="flex flex-col gap-2">
        {items.map((item, index) => (
          <li
            key={item.id}
            data-source={item.id}
            className="flex min-w-0 items-start gap-2 border-t border-border-default pt-2"
          >
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-surface-muted font-mono text-caption text-content-secondary"
            >
              {index + 1}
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
    </div>
  );
}
