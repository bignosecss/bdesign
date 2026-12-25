"use client";

import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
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

const nameLink = `inline-flex min-h-11 items-center rounded-sm text-body-lg font-medium text-content-primary no-underline decoration-[1.5px] underline-offset-4 hover:underline ${focusRing}`;

const cardShell = `group relative flex h-full flex-col overflow-hidden rounded-lg border border-border-default bg-surface-default hover:border-border-strong ${stateTransition}`;

/**
 * 144px decorative stage: inert, clipped and faded at the bottom edge. Content
 * is centered when it fits and safe-aligned to the top when a demo is taller
 * than the stage, so tall demos clip at the faded bottom edge, not the top.
 */
const stageClass =
  "pointer-events-none flex h-36 shrink-0 select-none items-center-safe justify-center overflow-hidden border-b border-border-default bg-surface-raised px-4 [mask-image:linear-gradient(to_bottom,black_82%,transparent)]";

function SectionHeading({ id, title, count }: { id: string; title: string; count: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <Heading level={2} size="lg" id={`${id}-title`}>
        {title}
      </Heading>
      <Text as="p" size="body-sm" tone="secondary" className="tabular-nums">
        {count}
      </Text>
    </div>
  );
}

function PatternCard({
  pattern,
  locale,
  openPatternLabel,
}: {
  pattern: CatalogPatternItem;
  locale: CatalogData["locale"];
  openPatternLabel: string;
}) {
  return (
    <article
      data-catalog-card={pattern.slug}
      data-catalog-kind="pattern"
      className={cardShell}
      title={pattern.summary}
    >
      <div aria-hidden="true" inert className={stageClass}>
        <PatternPreviewSlot slug={pattern.slug} locale={locale} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-4">
        <div className="flex min-w-0 items-baseline justify-between gap-2">
          <Heading level={3} size="sm" className="min-w-0 text-balance">
            <Link
              href={pattern.href}
              className={`rounded-sm text-inherit no-underline decoration-[1.5px] underline-offset-4 after:absolute after:inset-0 group-hover:underline ${focusRing}`}
            >
              {pattern.title}
            </Link>
          </Heading>
          <span className="shrink-0 text-body-sm text-content-secondary">{pattern.category}</span>
        </div>
        <Text
          as="p"
          size="body-sm"
          tone="secondary"
          data-catalog-description=""
          className="truncate"
        >
          {pattern.summary}
        </Text>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1.5">
          <span className="text-label-sm font-medium text-accent-text">
            {openPatternLabel} <span aria-hidden="true">→</span>
          </span>
          <span className="text-body-sm text-content-tertiary tabular-nums">
            {pattern.elementCountLabel}
          </span>
        </div>
      </div>
    </article>
  );
}

function EntryPreviewCard({ entry }: { entry: CatalogEntryItem }) {
  return (
    <article
      data-catalog-card={entry.slug}
      data-catalog-kind={entry.kind}
      className={cardShell}
      title={entry.description}
    >
      <div aria-hidden="true" inert className={stageClass}>
        <ComponentPreviewSlot component={entry.name} demo={entry.demoName} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-4">
        <div className="flex min-w-0 items-baseline justify-between gap-2">
          <Link
            href={entry.href}
            className={`text-label-md font-semibold text-content-primary no-underline decoration-[1.5px] underline-offset-4 after:absolute after:inset-0 group-hover:underline ${focusRing}`}
          >
            {entry.name}
          </Link>
          {entry.kind === "component" && entry.categoryLabel ? (
            <span data-catalog-category="" className="shrink-0 text-body-sm text-content-secondary">
              {entry.categoryLabel}
            </span>
          ) : null}
        </div>
        <Text
          as="p"
          size="body-sm"
          tone="secondary"
          data-catalog-description=""
          className="truncate"
        >
          {entry.description}
        </Text>
      </div>
    </article>
  );
}

function PreviewGrid({ entries }: { entries: CatalogEntryItem[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {entries.map((entry) => (
        <li key={entry.slug} className="min-w-0">
          <EntryPreviewCard entry={entry} />
        </li>
      ))}
    </ul>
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
 * Catalog Switch: AI Patterns stay as a fixed 2-column card grid; a sticky
 * segmented control switches the 33 Components and AI Elements between live
 * preview cards and a flat names-only index without leaving the page. Copy and
 * links come from the server data; the density state is local and instant.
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
        className="flex scroll-mt-12 flex-col gap-4"
      >
        <SectionHeading id="ai-patterns" title={data.patternsHeading} count={data.patternsCount} />
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.patterns.map((pattern) => (
            <li key={pattern.slug} className="min-w-0">
              <PatternCard
                pattern={pattern}
                locale={data.locale}
                openPatternLabel={data.openPatternLabel}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* The bar's ::before bleeds 8px past the reading column for the sticky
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
        className="flex scroll-mt-12 flex-col gap-4"
      >
        <SectionHeading
          id="components"
          title={data.componentsHeading}
          count={data.componentsCount}
        />
        {density === "preview" ? (
          <PreviewGrid entries={data.components} />
        ) : (
          <FlatIndex entries={data.components} />
        )}
      </section>

      <section
        id="ai-elements"
        aria-labelledby="ai-elements-title"
        className="flex scroll-mt-12 flex-col gap-4"
      >
        <SectionHeading
          id="ai-elements"
          title={data.aiElementsHeading}
          count={data.aiElementsCount}
        />
        {density === "preview" ? (
          <PreviewGrid entries={data.aiElements} />
        ) : (
          <FlatIndex entries={data.aiElements} />
        )}
      </section>
    </div>
  );
}
