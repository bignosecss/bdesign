"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export type DesignMdReaderSection = {
  key: string;
  name: string;
  short: string;
  tokens: boolean;
  extension: boolean;
  body: string;
};

export type DesignMdReaderLabels = {
  ariaLabel: string;
  fileLabel: string;
  yamlShort: string;
  yamlLong: string;
  yamlSr: string;
};

const stateChange =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const SECTION_TITLE_ID = "design-md-section-title";
const SECTION_SOURCE_ID = "design-md-section-source";

/**
 * Read-only DESIGN.md source reader. The section buttons switch the <pre>
 * between parsed sections of the file; every section body is passed from the
 * server so the client bundle never reads the filesystem. The raw <pre> has a
 * stable height cap and wraps long lines instead of scrolling sideways.
 */
export function DesignMdReader({
  sections,
  labels,
}: {
  sections: DesignMdReaderSection[];
  labels: DesignMdReaderLabels;
}) {
  const [activeKey, setActiveKey] = useState(sections[0]?.key ?? "");
  const active = sections.find((section) => section.key === activeKey) ?? sections[0];

  if (!active) return null;

  return (
    <div className="mt-1 overflow-hidden rounded-lg border border-border-default bg-surface-default">
      <div className="flex items-center justify-between gap-4 border-b border-border-default px-4 py-3">
        <span className="font-mono text-code text-content-primary">DESIGN.md</span>
        <span className="font-mono text-caption text-content-tertiary">{labels.fileLabel}</span>
      </div>
      <div className="grid sm:grid-cols-[12rem_minmax(0,1fr)]">
        <nav
          aria-label={labels.ariaLabel}
          className="border-b border-border-default p-2 sm:border-b-0 sm:border-r"
        >
          <ul className="flex flex-col gap-0.5">
            {sections.map((section) => {
              const selected = section.key === active.key;
              return (
                <li key={section.key}>
                  <button
                    type="button"
                    data-shape="surface"
                    aria-pressed={selected}
                    aria-controls={SECTION_SOURCE_ID}
                    onClick={() => setActiveKey(section.key)}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-body-sm sm:min-h-10",
                      stateChange,
                      focusRing,
                      selected
                        ? "bg-surface-raised text-content-primary"
                        : "text-content-navigation hover:bg-surface-raised hover:text-content-primary",
                    )}
                  >
                    <span className="min-w-0">{section.short}</span>
                    {section.tokens ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="font-mono text-caption text-content-tertiary"
                        >
                          {labels.yamlShort}
                        </span>
                        <span className="sr-only">{labels.yamlSr}</span>
                      </>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 pt-4 pb-3">
            <h3 id={SECTION_TITLE_ID} className="text-headline-sm text-content-primary">
              {active.name}
            </h3>
            {active.tokens ? (
              <span className="font-mono text-caption text-content-tertiary">
                {labels.yamlLong}
              </span>
            ) : null}
          </div>
          <pre
            id={SECTION_SOURCE_ID}
            data-md-lang="markdown"
            aria-labelledby={SECTION_TITLE_ID}
            tabIndex={0}
            className={cn(
              "max-h-96 overflow-auto border-t border-border-default px-4 py-3 font-mono text-code whitespace-pre-wrap wrap-anywhere text-content-secondary",
              focusRing,
            )}
          >
            {active.body}
          </pre>
        </div>
      </div>
    </div>
  );
}
