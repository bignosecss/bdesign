"use client";

import { Badge } from "@bdesign-react/Badge";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ShowcaseSlot =
  "action" | "form" | "overlay" | "feedback" | "token" | "prompt-composer" | "workspace";

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";

/** Quiet per-tile docs link: visible name is the accessible name, neutral until hover. */
export const tileLinkClasses = `inline-flex min-h-6 shrink-0 items-center rounded-sm text-label-sm text-content-secondary no-underline underline-offset-4 hover:text-content-primary hover:underline ${stateTransition} ${focusRing}`;

export function TileLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={tileLinkClasses}>
      {children}
    </Link>
  );
}

/**
 * Home showcase tile: one clean surface with a single border. Content sits
 * directly on the card, and the label row anchors the bottom.
 */
export function ShowcaseTile({
  slot,
  label,
  badge,
  href,
  linkLabel,
  className,
  children,
}: {
  slot: ShowcaseSlot;
  label: string;
  badge?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  const link = href && linkLabel ? <TileLink href={href}>{linkLabel}</TileLink> : null;

  return (
    <article
      data-showcase={slot}
      className={cn(
        "flex min-w-0 flex-col rounded-3xl border border-border-default bg-surface-default p-5",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      <div className="flex items-center justify-between gap-3 pt-4">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="min-w-0 truncate text-label-md text-content-primary">{label}</h3>
          {badge ? <Badge size="sm">{badge}</Badge> : null}
        </div>
        {link}
      </div>
    </article>
  );
}
