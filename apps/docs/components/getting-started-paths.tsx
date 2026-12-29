"use client";

import { Heading } from "@bdesign-react/Heading";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@bdesign-react/Tabs";
import { Text } from "@bdesign-react/Text";
import { useEffect, useMemo, useState } from "react";
import type {
  GettingStartedCodeKey,
  GettingStartedCodeRef,
  GettingStartedContent,
} from "@/content/types";
import type { Locale } from "@/lib/i18n";
import { CodeBlock } from "./code-block";
import { RichText } from "./rich-text";

export type GettingStartedCodeMap = Record<GettingStartedCodeKey, { html: string; code: string }>;

function pad(index: number) {
  return String(index + 1).padStart(2, "0");
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StepCode({
  codeRef,
  stepLabel,
  codeBlocks,
}: {
  codeRef: GettingStartedCodeRef;
  stepLabel: string;
  codeBlocks: GettingStartedCodeMap;
}) {
  const block = codeBlocks[codeRef.key];
  return (
    <CodeBlock
      html={block.html}
      code={block.code}
      title={codeRef.title}
      copyLabel={`${codeRef.title} · ${stepLabel}`}
    />
  );
}

/**
 * Guided path selector: the two installation paths as a segmented control
 * showing one path's steps at a time. Both panels stay mounted so the Markdown
 * endpoint keeps both paths; only the active panel carries its section anchor,
 * and TOC/anchor clicks switch tabs before scrolling.
 */
export function GettingStartedPaths({
  content,
  locale,
  version,
  codeBlocks,
}: {
  content: GettingStartedContent;
  locale: Locale;
  version: string;
  codeBlocks: GettingStartedCodeMap;
}) {
  const paths = useMemo(
    () => [content.paths.cli, content.paths.npm],
    [content.paths.cli, content.paths.npm],
  );
  const [value, setValue] = useState(paths[0]?.id ?? "cli-install");

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      const target = paths.find((path) => path.id === hash);
      if (!target) return;
      setValue(target.id);
      requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ block: "start" });
      });
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = (event.target as HTMLElement | null)?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute("href")?.slice(1) ?? "";
      const target = paths.find((path) => path.id === id);
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      window.history.pushState(null, "", `#${id}`);
      setValue(target.id);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          document.getElementById(id)?.scrollIntoView({
            block: "start",
            behavior: reduce ? "auto" : "smooth",
          }),
        ),
      );
    };
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
      document.removeEventListener("click", onClick, true);
    };
  }, [paths]);

  function handleValueChange(next: string | number | null) {
    const id = String(next);
    setValue(id);
    if (window.location.hash && paths.some((path) => `#${path.id}` === window.location.hash)) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#${id}`,
      );
    }
  }

  return (
    <Tabs
      value={value}
      onValueChange={handleValueChange}
      variant="filled"
      className="flex flex-col"
    >
      <TabsList aria-label={content.pathsAria} className="self-start">
        {paths.map((path) => (
          <TabsTrigger key={path.id} value={path.id}>
            {path.tab}
          </TabsTrigger>
        ))}
      </TabsList>
      {paths.map((path) => (
        <TabsContent
          key={path.id}
          value={path.id}
          keepMounted
          className="flex flex-col gap-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <span
            id={value === path.id ? path.id : undefined}
            aria-hidden="true"
            className="block scroll-mt-24"
          />
          <header className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <Heading level={2} size="lg" id={`${path.id}-title`}>
                {path.sectionTitle}
              </Heading>
              <span className="text-caption text-content-secondary">{path.requirement}</span>
            </div>
            <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
              <RichText text={path.intro} locale={locale} values={{ version }} />
            </Text>
          </header>
          <ol className="flex flex-col gap-7">
            {path.steps.map((step, index) =>
              step.verify ? (
                <li
                  key={step.id}
                  className="flex flex-col gap-2 rounded-lg border border-border-default bg-surface-raised p-4"
                >
                  <div className="flex items-center gap-2 text-success-base">
                    <CheckIcon />
                    <Heading level={3} size="sm" className="text-content-primary">
                      {step.label}
                    </Heading>
                  </div>
                  {step.body ? (
                    <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
                      <RichText text={step.body} locale={locale} />
                    </Text>
                  ) : null}
                </li>
              ) : (
                <li key={step.id} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
                  <span
                    aria-hidden="true"
                    className="pt-0.5 font-mono text-code text-content-secondary"
                  >
                    {pad(index)}
                  </span>
                  <div className="flex min-w-0 flex-col gap-3">
                    <Heading level={3} size="sm">
                      {step.label}
                    </Heading>
                    {step.body ? (
                      <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
                        <RichText text={step.body} locale={locale} />
                      </Text>
                    ) : null}
                    {step.codes?.map((codeRef) => (
                      <StepCode
                        key={codeRef.key}
                        codeRef={codeRef}
                        stepLabel={step.label}
                        codeBlocks={codeBlocks}
                      />
                    ))}
                    {step.note ? (
                      <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
                        <RichText text={step.note} locale={locale} />
                      </Text>
                    ) : null}
                    {step.after ? (
                      <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
                        <RichText text={step.after} locale={locale} />
                      </Text>
                    ) : null}
                  </div>
                </li>
              ),
            )}
          </ol>
        </TabsContent>
      ))}
    </Tabs>
  );
}
