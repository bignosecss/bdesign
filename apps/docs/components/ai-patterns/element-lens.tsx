"use client";

import { Badge } from "@bdesign-react/Badge";
import { Card } from "@bdesign-react/Card";
import { Chip } from "@bdesign-react/Chip";
import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { useState } from "react";
import { formatMessage } from "@/lib/i18n";
import type { AiPatternHubData } from "./hub-types";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const chipClass = `h-9 justify-start rounded-full px-3 hover:border-border-strong pointer-coarse:h-11 md:w-full md:rounded-md motion-reduce:transition-none ${focusRing}`;

const componentLinkClass = `inline-flex min-h-7 max-w-full flex-wrap items-center rounded-sm text-label-sm font-medium text-accent-text underline decoration-border-strong underline-offset-2 hover:decoration-accent-text pointer-coarse:min-h-11 ${focusRing}`;

const headingLinkClass = `rounded-sm text-inherit no-underline after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring group-hover:underline group-hover:underline-offset-4`;

/**
 * Element lens: pick one element from the manifest to filter the pattern
 * cards. Matching cards show that element's role, the status line reports the
 * visible count, and the selected element's component page link appears beside
 * it. The selected element is local state; all data comes from the server.
 */
export function ElementLens({ data }: { data: AiPatternHubData }) {
  const { copy, elements, patterns } = data;
  const { labels } = copy;
  const [selected, setSelected] = useState<string | null>(null);
  const selectedElement = elements.find((entry) => entry.component === selected) ?? null;
  const visiblePatterns = selectedElement
    ? patterns.filter((pattern) =>
        pattern.elements.some((element) => element.component === selectedElement.component),
      )
    : patterns;

  const statusText = selectedElement
    ? formatMessage(labels.showingFiltered, {
        shown: visiblePatterns.length,
        total: patterns.length,
        element: selectedElement.component,
      })
    : formatMessage(labels.showingAll, { count: patterns.length });

  return (
    <section
      id="patterns"
      aria-labelledby="patterns-title"
      className="flex scroll-mt-20 flex-col gap-6"
    >
      <div className="flex flex-col gap-2">
        <Heading level={2} size="lg" id="patterns-title" className="text-balance">
          {copy.patternList.heading}
        </Heading>
        <Text as="p" size="body-md" tone="secondary" className="text-pretty">
          {copy.patternList.lead}
        </Text>
      </div>

      <div
        id="elements"
        className="grid scroll-mt-20 gap-6 md:grid-cols-[12.5rem_minmax(0,1fr)] md:gap-8"
      >
        <div className="flex min-w-0 flex-col gap-3 md:sticky md:top-20 md:max-h-[calc(100dvh-6rem)] md:self-start md:overflow-y-auto md:pb-2">
          <div className="flex flex-col gap-1.5">
            <Heading level={3} size="md" id="elements-title" className="text-balance">
              {copy.elementList.heading}
            </Heading>
            <Text as="p" size="body-sm" tone="secondary" className="text-pretty">
              {copy.elementList.lead}
            </Text>
          </div>
          <div
            role="group"
            aria-label={labels.filterGroupAria}
            className="flex flex-wrap gap-1.5 md:flex-col md:flex-nowrap"
          >
            <Chip
              selected={selectedElement === null}
              onClick={() => setSelected(null)}
              aria-controls="lens-results"
              className={chipClass}
            >
              {labels.filterAll}
            </Chip>
            {elements.map((element) => {
              const active = selectedElement?.component === element.component;
              return (
                <Chip
                  key={element.component}
                  selected={active}
                  onClick={() => setSelected(active ? null : element.component)}
                  aria-controls="lens-results"
                  className={chipClass}
                >
                  {element.component}
                </Chip>
              );
            })}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p role="status" className="text-body-sm text-content-secondary tabular-nums">
              {statusText}
            </p>
            {selectedElement ? (
              <Link
                href={selectedElement.href}
                aria-label={formatMessage(labels.openComponentAria, {
                  name: selectedElement.component,
                })}
                className={componentLinkClass}
              >
                {formatMessage(labels.componentPageLink, { name: selectedElement.component })}
                <span aria-hidden="true" className="ml-1">
                  →
                </span>
              </Link>
            ) : null}
          </div>

          <ul id="lens-results" className="flex flex-col gap-4">
            {visiblePatterns.map((pattern) => {
              const role = selectedElement
                ? pattern.elements.find(
                    (element) => element.component === selectedElement.component,
                  )?.role
                : undefined;
              return (
                <li key={pattern.slug} data-hub-pattern={pattern.slug} className="min-w-0">
                  <Card className="relative min-w-0">
                    <div className="flex min-w-0 flex-col gap-2.5 p-4 sm:p-5">
                      <div className="flex flex-col gap-1">
                        <span className="text-label-sm text-content-tertiary">
                          {pattern.category}
                        </span>
                        <Heading level={3} size="md" className="text-balance">
                          <Link
                            href={pattern.href}
                            aria-label={formatMessage(labels.openPatternAria, {
                              name: pattern.title,
                            })}
                            className={headingLinkClass}
                          >
                            {pattern.title}
                          </Link>
                        </Heading>
                      </div>
                      <Text as="p" size="body-md" tone="secondary" className="text-pretty">
                        {pattern.summary}
                      </Text>
                      {role && selectedElement ? (
                        <div
                          role="note"
                          aria-label={formatMessage(labels.roleInPattern, {
                            name: selectedElement.component,
                          })}
                          className="border-l-2 border-accent-base pl-3"
                        >
                          <p className="text-label-sm font-semibold text-accent-text">
                            {selectedElement.component}
                          </p>
                          <p className="mt-0.5 text-body-sm text-content-primary text-pretty">
                            {role}
                          </p>
                        </div>
                      ) : null}
                      <ul aria-label={labels.elementsHeading} className="flex flex-wrap gap-1.5">
                        {pattern.elements.map((element) => (
                          <li key={element.component}>
                            <Badge
                              tone={
                                selectedElement?.component === element.component
                                  ? "accent"
                                  : "neutral"
                              }
                            >
                              {element.component}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
