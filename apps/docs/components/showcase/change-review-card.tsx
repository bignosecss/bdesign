"use client";

import { Badge } from "@bdesign-react/Badge";
import { Button } from "@bdesign-react/Button";
import { Diff, type DiffLine } from "@bdesign-react/Diff";
import { FileTree, type FileTreeItem } from "@bdesign-react/FileTree";
import { TestResults, type TestResultItem } from "@bdesign-react/TestResults";
import { useCallback, useEffect, useRef, useState } from "react";
import { getShowcase } from "@/lib/content/showcase";
import { formatMessage, localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile } from "./tile";

type FileId = "sync" | "hook" | "test" | "legacy";
type RunPhase = "failed" | "running" | "passed";
type ChangeReviewCopy = ReturnType<typeof getShowcase>["changeReview"];

const FILES: FileTreeItem[] = [
  { id: "sync", path: "src/lib/sync.ts", status: "modified", meta: "+8 −4" },
  { id: "hook", path: "src/hooks/use-sync.ts", status: "modified", meta: "+2 −1" },
  { id: "test", path: "src/lib/sync.test.ts", status: "added", meta: "+18" },
  { id: "legacy", path: "src/lib/legacy-sync.ts", status: "removed", meta: "−31" },
];

const DIFFS: Record<FileId, { path: string; meta: string; lines: DiffLine[] }> = {
  sync: {
    path: "src/lib/sync.ts",
    meta: "+8 −4",
    lines: [
      {
        type: "context",
        oldLine: 18,
        newLine: 18,
        content: "export async function sync(url: string) {",
      },
      { type: "removed", oldLine: 19, content: "  const res = await fetch(url);" },
      { type: "added", newLine: 19, content: "  const res = await retry(() => fetch(url));" },
      { type: "context", oldLine: 20, newLine: 20, content: "  if (!res.ok) {" },
      { type: "removed", oldLine: 21, content: "    throw new Error(res.statusText);" },
      { type: "added", newLine: 21, content: "    throw new SyncError(res.status);" },
      { type: "context", oldLine: 22, newLine: 22, content: "  }" },
      { type: "added", newLine: 23, content: "  return res.json();" },
      { type: "context", oldLine: 23, newLine: 24, content: "}" },
    ],
  },
  hook: {
    path: "src/hooks/use-sync.ts",
    meta: "+2 −1",
    lines: [
      { type: "context", oldLine: 7, newLine: 7, content: "const { mutate } = useMutation({" },
      { type: "removed", oldLine: 8, content: "  mutationFn: fetchSync," },
      { type: "added", newLine: 8, content: "  mutationFn: () => sync(endpoint)," },
      {
        type: "context",
        oldLine: 9,
        newLine: 9,
        content: "  onSuccess: () => queryClient.invalidate(),",
      },
      { type: "context", oldLine: 10, newLine: 10, content: "  retry: 2," },
      { type: "context", oldLine: 11, newLine: 11, content: "});" },
    ],
  },
  test: {
    path: "src/lib/sync.test.ts",
    meta: "+18",
    lines: [
      { type: "added", newLine: 1, content: 'import { it, expect } from "vitest";' },
      { type: "added", newLine: 2, content: 'import { sync } from "./sync";' },
      { type: "added", newLine: 3, content: "" },
      { type: "added", newLine: 4, content: 'describe("sync", () => {' },
      { type: "added", newLine: 5, content: '  it("retries a failed request", async () => {' },
      { type: "added", newLine: 6, content: '    const res = await sync("/api/sync");' },
      { type: "added", newLine: 7, content: "    expect(res).toEqual({ ok: true });" },
      { type: "added", newLine: 8, content: "  });" },
    ],
  },
  legacy: {
    path: "src/lib/legacy-sync.ts",
    meta: "−31",
    lines: [
      { type: "removed", oldLine: 1, content: "// Legacy sync path kept behind a flag." },
      { type: "removed", oldLine: 2, content: "export function legacySync(url: string) {" },
      { type: "removed", oldLine: 3, content: "  return navigator.sendBeacon(url);" },
      { type: "removed", oldLine: 4, content: "}" },
      { type: "removed", oldLine: 5, content: 'export const LEGACY_FLAG = "sync.legacy";' },
    ],
  },
};

function testItems(phase: RunPhase, copy: ChangeReviewCopy): TestResultItem[] {
  if (phase === "running") {
    return [
      { id: "retry", name: copy.testNames.retry, status: "passed", duration: "8ms" },
      { id: "banner", name: copy.testNames.banner, status: "running" },
      { id: "empty", name: copy.testNames.empty, status: "skipped" },
      { id: "queue", name: copy.testNames.queue, status: "queued" },
    ];
  }
  if (phase === "passed") {
    return [
      { id: "retry", name: copy.testNames.retry, status: "passed", duration: "8ms" },
      { id: "banner", name: copy.testNames.banner, status: "passed", duration: "11ms" },
      { id: "empty", name: copy.testNames.empty, status: "skipped" },
      { id: "queue", name: copy.testNames.queue, status: "passed", duration: "6ms" },
    ];
  }
  return [
    { id: "retry", name: copy.testNames.retry, status: "passed", duration: "8ms" },
    {
      id: "banner",
      name: copy.testNames.banner,
      status: "failed",
      duration: "14ms",
      failure: copy.failure,
    },
    { id: "empty", name: copy.testNames.empty, status: "skipped" },
    { id: "queue", name: copy.testNames.queue, status: "passed", duration: "6ms" },
  ];
}

function useCheckRun() {
  const [phase, setPhase] = useState<RunPhase>("failed");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const rerun = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    setPhase("running");
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setPhase("passed");
    }, 700);
  }, []);

  return { phase, rerun };
}

/**
 * Landing showcase card: a compact change-review workbench. Selecting a file
 * swaps the unified diff, and rerunning the checks moves the result from one
 * failure to a clean pass. Built only from package components so the landing
 * page never imports the docs demo map.
 */
export function ChangeReviewCard() {
  const locale = useLocale();
  const copy = getShowcase(locale).changeReview;
  const [selected, setSelected] = useState<FileId>("sync");
  const { phase, rerun } = useCheckRun();
  const diff = DIFFS[selected];
  const stateText =
    phase === "failed"
      ? copy.checkState.failing
      : phase === "running"
        ? copy.checkState.checking
        : copy.checkState.passed;
  const badgeTone = phase === "failed" ? "error" : phase === "running" ? "accent" : "success";

  return (
    <ShowcaseTile
      slot="change-review"
      label={copy.label}
      href={localePath(locale, "/docs/components/diff")}
      linkLabel={copy.linkLabel}
    >
      <div className="flex min-h-0 flex-col gap-3 sm:h-[30rem]">
        <header className="flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <p className="min-w-0 truncate text-label-md text-content-primary">{copy.title}</p>
            <span role="status" aria-live="polite" className="inline-flex shrink-0">
              <Badge tone={badgeTone} size="sm">
                {stateText}
              </Badge>
            </span>
          </div>
          <span className="shrink-0 font-mono text-caption tabular-nums text-content-tertiary">
            {copy.meta}
          </span>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-3 sm:grid-cols-[minmax(10rem,12rem)_minmax(0,1fr)]">
          <div className="min-h-0 sm:overflow-y-auto">
            <FileTree
              label={copy.filesLabel}
              items={FILES}
              selectedId={selected}
              onSelect={(id) => setSelected(id as FileId)}
              labels={copy.fileStatus}
            />
          </div>
          <Diff
            label={formatMessage(copy.diffLabel, { path: diff.path })}
            path={diff.path}
            meta={diff.meta}
            lines={diff.lines}
            labels={copy.diffLabels}
          />
        </div>

        <TestResults
          label={copy.testsLabel}
          heading={copy.testsHeading}
          summary={copy.summary[phase]}
          action={
            <Button variant="ghost" size="sm" onClick={rerun} disabled={phase === "running"}>
              {phase === "running" ? copy.running : copy.rerun}
            </Button>
          }
          items={testItems(phase, copy)}
          labels={copy.testStatus}
        />
      </div>
    </ShowcaseTile>
  );
}
