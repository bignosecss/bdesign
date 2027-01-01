"use client";

import { Heading } from "@bdesign-react/Heading";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { PatternPreviewSlot } from "./pattern-preview";
import { ComponentPreviewSlot } from "./preview-slot";
import type { CatalogData, CatalogEntryItem, CatalogPatternItem } from "./types";

type Density = "preview" | "index";

const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const focusWithinRing =
  "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus-ring";

const nameLink = `inline-flex min-h-11 items-center rounded-sm text-label-md text-content-primary no-underline decoration-[1.5px] underline-offset-4 hover:underline ${focusRing}`;

/**
 * Soft preview tile: one borderless raised card that owns the whole surface,
 * with a 2:1 preview window cut into it (no second panel tone). The outer
 * radius (24px) minus the 12px padding leaves the inner radius (12px). The
 * whole card is one link; its preview is inert and the caption sits above the
 * window so names stay scannable.
 */
const tileClass = cn(
  "group relative flex h-full min-w-0 flex-col gap-3 overflow-hidden rounded-3xl bg-surface-raised p-3 hover:bg-surface-raised-high",
  stateTransition,
  focusWithinRing,
);

function ArrowUpRightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
    </svg>
  );
}

function SectionHeading({ id, title }: { id: string; title: string }) {
  return (
    <Heading level={2} size="lg" id={`${id}-title`}>
      {title}
    </Heading>
  );
}

function Caption({
  title,
  href,
  meta,
  showCategoryAttr = false,
}: {
  title: string;
  href: string;
  meta?: string;
  showCategoryAttr?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 px-2 pt-0.5">
      <Heading level={3} size="sm" className="min-w-0">
        <Link
          href={href}
          className="rounded-sm text-inherit no-underline decoration-[1.5px] underline-offset-4 after:absolute after:inset-0 focus-visible:outline-none group-hover:underline"
        >
          {title}
        </Link>
      </Heading>
      <span className="flex shrink-0 items-center gap-2">
        {meta ? (
          <span
            data-catalog-category={showCategoryAttr ? "" : undefined}
            className="text-body-sm text-content-secondary"
          >
            {meta}
          </span>
        ) : null}
        <span
          aria-hidden="true"
          className={cn(
            "flex size-7 shrink-0 items-center justify-center text-content-tertiary group-hover:text-content-primary",
            stateTransition,
          )}
        >
          <ArrowUpRightIcon />
        </span>
      </span>
    </div>
  );
}

function PatternPreview({ slug, locale }: { slug: string; locale: CatalogData["locale"] }) {
  return (
    <div data-catalog-well="" className="aspect-[2/1] w-full overflow-hidden rounded-lg">
      <div
        aria-hidden="true"
        inert
        data-catalog-preview=""
        className="pointer-events-none h-full w-full select-none overflow-hidden [mask-image:linear-gradient(to_bottom,black_88%,transparent)]"
      >
        {/* Narrow cards scale the 34rem scenario down; xl cards fit it at full size. */}
        <div className="h-full w-[117.647%] origin-top-left scale-[0.85] xl:w-full xl:scale-100">
          <PatternPreviewSlot slug={slug} locale={locale} />
        </div>
      </div>
    </div>
  );
}

function EntryPreview({ entry }: { entry: CatalogEntryItem }) {
  return (
    <div data-catalog-well="" className="aspect-[2/1] w-full overflow-hidden rounded-lg">
      <div
        aria-hidden="true"
        inert
        data-catalog-preview=""
        className="pointer-events-none flex h-full w-full select-none items-center justify-center overflow-hidden [mask-image:linear-gradient(to_bottom,black_88%,transparent)]"
      >
        <ComponentPreviewSlot component={entry.name} demo={entry.demoName} />
      </div>
    </div>
  );
}

function PatternCard({
  pattern,
  locale,
}: {
  pattern: CatalogPatternItem;
  locale: CatalogData["locale"];
}) {
  return (
    <article
      data-catalog-card={pattern.slug}
      data-catalog-kind="pattern"
      title={pattern.summary}
      className={tileClass}
    >
      <Caption title={pattern.title} href={pattern.href} meta={pattern.category} />
      <PatternPreview slug={pattern.slug} locale={locale} />
    </article>
  );
}

function EntryPreviewCard({ entry }: { entry: CatalogEntryItem }) {
  const meta = entry.kind === "ai" ? undefined : entry.categoryLabel;
  return (
    <article
      data-catalog-card={entry.slug}
      data-catalog-kind={entry.kind}
      title={entry.description}
      className={tileClass}
    >
      <Caption
        title={entry.name}
        href={entry.href}
        meta={meta}
        showCategoryAttr={entry.kind === "component"}
      />
      <EntryPreview entry={entry} />
    </article>
  );
}

function FlatIndex({ entries }: { entries: CatalogEntryItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-8 gap-y-0.5 sm:grid-cols-3">
      {entries.map((entry) => (
        <li key={entry.slug} className="min-w-0">
          <Link href={entry.href} data-catalog-index-link="" className={nameLink}>
            {entry.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Catalog Switch: AI Patterns, Components and AI Elements share one soft tile
 * grid, two columns for the wide pattern scenes and three for compact
 * components and elements on wide screens. A sticky segmented control keeps
 * the names-only Index mode for the building blocks. Copy and links come from
 * the server data; the density state is local and instant.
 */
export function CatalogSwitch({ data }: { data: CatalogData }) {
  const [density, setDensity] = useState<Density>("preview");
  const modes: { key: Density; label: string }[] = [
    { key: "preview", label: data.densityPreviewLabel },
    { key: "index", label: data.densityIndexLabel },
  ];

  return (
    <div className="flex flex-col gap-10">
      <section
        id="ai-patterns"
        aria-labelledby="ai-patterns-title"
        className="flex scroll-mt-12 flex-col gap-5"
      >
        <SectionHeading id="ai-patterns" title={data.patternsHeading} />
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.patterns.map((pattern) => (
            <li key={pattern.slug} className="min-w-0">
              <PatternCard pattern={pattern} locale={data.locale} />
            </li>
          ))}
        </ul>
      </section>

      {/* The bar's ::before bleeds 8px past the content column for the sticky
          surface while the element box itself stays inside the column. */}
      <div
        data-catalog-density-bar=""
        data-md-ignore
        className="sticky top-14 z-10 flex flex-wrap items-center justify-between gap-3 py-2.5 before:absolute before:inset-y-0 before:-inset-x-2 before:-z-10 before:border-b before:border-border-default before:bg-surface-page before:content-['']"
      >
        <span className="text-label-sm text-content-secondary">{data.densityLabel}</span>
        <div
          role="group"
          aria-label={data.densityLabel}
          className="inline-flex items-center gap-1 rounded-full bg-surface-muted p-1"
        >
          {modes.map((mode) => {
            const active = density === mode.key;
            return (
              <button
                key={mode.key}
                type="button"
                aria-pressed={active}
                onClick={() => setDensity(mode.key)}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-full px-3.5 text-label-md pointer-coarse:min-h-11",
                  stateTransition,
                  focusRing,
                  active
                    ? "bg-surface-default text-content-primary shadow-sm"
                    : "text-content-secondary hover:text-content-primary",
                )}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      <section
        id="components"
        aria-labelledby="components-title"
        className="flex scroll-mt-12 flex-col gap-5"
      >
        <SectionHeading id="components" title={data.componentsHeading} />
        {density === "preview" ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {data.components.map((entry) => (
              <li key={entry.slug} className="min-w-0">
                <EntryPreviewCard entry={entry} />
              </li>
            ))}
          </ul>
        ) : (
          <FlatIndex entries={data.components} />
        )}
      </section>

      <section
        id="ai-elements"
        aria-labelledby="ai-elements-title"
        className="flex scroll-mt-12 flex-col gap-5"
      >
        <SectionHeading id="ai-elements" title={data.aiElementsHeading} />
        {density === "preview" ? (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.aiElements.map((entry) => (
              <li key={entry.slug} className="min-w-0">
                <EntryPreviewCard entry={entry} />
              </li>
            ))}
          </ul>
        ) : (
          <FlatIndex entries={data.aiElements} />
        )}
      </section>
    </div>
  );
}
