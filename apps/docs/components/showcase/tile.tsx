"use client";

import Link from "next/link";
import { createContext, useContext, type ReactNode } from "react";

export type ShowcaseSlot = "action" | "form" | "overlay" | "conversation" | "feedback" | "token";

export const SHOWCASE_SLOTS: readonly ShowcaseSlot[] = [
  "action",
  "form",
  "overlay",
  "conversation",
  "feedback",
  "token",
];

/** Prototype direction driving the home showcase layout: A quiet gallery, B browse gallery, C showroom. */
export type ShowcaseLayout = "a" | "b" | "c";

const ShowcaseLayoutContext = createContext<ShowcaseLayout>("a");

export const ShowcaseLayoutProvider = ShowcaseLayoutContext.Provider;

export function useShowcaseLayout(): ShowcaseLayout {
  return useContext(ShowcaseLayoutContext);
}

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
 * Home-only tile shell shared by the six live demos. The layout context picks
 * one of three grammar-consistent shells: A quiet gallery card, B browse tile
 * (raised preview well inside a white card), C showroom stage (white frame,
 * quiet header and a roomier raised preview mat). `data-showcase` stays on the
 * outermost tile element for every direction.
 */
export function ShowcaseTile({
  slot,
  label,
  href,
  linkLabel,
  children,
}: {
  slot: ShowcaseSlot;
  label: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
}) {
  const layout = useShowcaseLayout();
  const link = href && linkLabel ? <TileLink href={href}>{linkLabel}</TileLink> : null;

  if (layout === "b") {
    return (
      <article
        data-showcase={slot}
        className="flex h-full min-w-0 flex-col rounded-3xl border border-border-default bg-surface-default p-2"
      >
        <div className="flex min-h-[16rem] min-w-0 flex-1 flex-col rounded-2xl bg-surface-raised p-4 sm:p-5">
          {children}
        </div>
        <div className="flex items-center justify-between gap-3 px-3 pt-2 pb-1.5">
          <h3 className="min-w-0 text-label-md text-content-primary">{label}</h3>
          {link}
        </div>
      </article>
    );
  }

  if (layout === "c") {
    return (
      <article
        data-showcase={slot}
        className="flex h-full min-w-0 flex-col rounded-3xl border border-border-default bg-surface-default p-2"
      >
        <header className="flex items-center justify-between gap-3 px-4 pt-3 pb-2.5 sm:px-5">
          <h3 className="min-w-0 text-headline-sm text-content-primary">{label}</h3>
          {link}
        </header>
        <div className="flex min-h-[12rem] min-w-0 flex-1 flex-col justify-center rounded-2xl bg-surface-raised p-5 sm:min-h-[14rem] sm:p-8">
          {children}
        </div>
      </article>
    );
  }

  return (
    <article
      data-showcase={slot}
      className="flex h-full min-w-0 flex-col gap-5 rounded-lg border border-border-default bg-surface-default p-5 sm:p-6"
    >
      <header className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-label-md text-content-primary">{label}</h3>
        {link}
      </header>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
    </article>
  );
}
