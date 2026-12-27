"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { Locale } from "@/lib/i18n";
import { PreviewSkeleton, useNearViewport } from "./preview-slot";

type PatternSlug =
  | "research-answer"
  | "permission"
  | "clarify"
  | "long-task"
  | "failure-retry"
  | "long-conversation"
  | "basic-answer"
  | "coding-agent"
  | "composer"
  | "queue"
  | "subagent"
  | "context"
  | "file-changes"
  | "test-results"
  | "suggestion"
  | "stack-trace"
  | "checkpoint"
  | "task"
  | "permission-mode";
type PatternDemo = ComponentType<Record<string, never>>;

function PatternLoading() {
  return <PreviewSkeleton />;
}

/**
 * One lazy chunk per AI Pattern demo and locale. Only the rendered locale's
 * six modules are fetched; the shared patternDemoMap is not imported because
 * it statically pulls every pattern, forms and feedback demo module.
 */
const PATTERN_DEMOS: Record<Locale, Record<PatternSlug, PatternDemo>> = {
  en: {
    "research-answer": dynamic(
      () =>
        import("@/components/pattern-demos/ai-research-answer.demo.en").then((module) => ({
          default: module.ResearchAnswer,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    permission: dynamic(
      () =>
        import("@/components/pattern-demos/ai-permission.demo.en").then((module) => ({
          default: module.PermissionBeforeAction,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    clarify: dynamic(
      () =>
        import("@/components/pattern-demos/ai-clarify.demo.en").then((module) => ({
          default: module.ClarifyBeforeActing,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "long-task": dynamic(
      () =>
        import("@/components/pattern-demos/ai-long-task.demo.en").then((module) => ({
          default: module.LongTaskWithArtifact,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "failure-retry": dynamic(
      () =>
        import("@/components/pattern-demos/ai-failure-retry.demo.en").then((module) => ({
          default: module.FailureAndRetry,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "long-conversation": dynamic(
      () =>
        import("@/components/pattern-demos/ai-long-conversation.demo.en").then((module) => ({
          default: module.LongConversation,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "basic-answer": dynamic(
      () =>
        import("@/components/pattern-demos/ai-basic-answer.demo.en").then((module) => ({
          default: module.BasicAnswer,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "coding-agent": dynamic(
      () =>
        import("@/components/pattern-demos/ai-coding-agent.demo.en").then((module) => ({
          default: module.CodingAgent,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    composer: dynamic(
      () =>
        import("@/components/pattern-demos/ai-composer.demo.en").then((module) => ({
          default: module.Composer,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    queue: dynamic(
      () =>
        import("@/components/pattern-demos/ai-queue.demo.en").then((module) => ({
          default: module.QueueFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    subagent: dynamic(
      () =>
        import("@/components/pattern-demos/ai-subagent.demo.en").then((module) => ({
          default: module.SubagentDelegation,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    context: dynamic(
      () =>
        import("@/components/pattern-demos/ai-context.demo.en").then((module) => ({
          default: module.ContextBudget,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "file-changes": dynamic(
      () =>
        import("@/components/pattern-demos/ai-file-changes.demo.en").then((module) => ({
          default: module.FileChanges,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "test-results": dynamic(
      () =>
        import("@/components/pattern-demos/ai-test-results.demo.en").then((module) => ({
          default: module.TestResultsFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    suggestion: dynamic(
      () =>
        import("@/components/pattern-demos/ai-suggestion.demo.en").then((module) => ({
          default: module.SuggestionPrompts,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "stack-trace": dynamic(
      () =>
        import("@/components/pattern-demos/ai-stack-trace.demo.en").then((module) => ({
          default: module.StackTraceFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    checkpoint: dynamic(
      () =>
        import("@/components/pattern-demos/ai-checkpoint.demo.en").then((module) => ({
          default: module.CheckpointFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    task: dynamic(
      () =>
        import("@/components/pattern-demos/ai-task.demo.en").then((module) => ({
          default: module.TaskFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "permission-mode": dynamic(
      () =>
        import("@/components/pattern-demos/ai-permission-mode.demo.en").then((module) => ({
          default: module.PermissionModeFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
  },
  "zh-CN": {
    "research-answer": dynamic(
      () =>
        import("@/components/pattern-demos/ai-research-answer.demo").then((module) => ({
          default: module.ResearchAnswer,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    permission: dynamic(
      () =>
        import("@/components/pattern-demos/ai-permission.demo").then((module) => ({
          default: module.PermissionBeforeAction,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    clarify: dynamic(
      () =>
        import("@/components/pattern-demos/ai-clarify.demo").then((module) => ({
          default: module.ClarifyBeforeActing,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "long-task": dynamic(
      () =>
        import("@/components/pattern-demos/ai-long-task.demo").then((module) => ({
          default: module.LongTaskWithArtifact,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "failure-retry": dynamic(
      () =>
        import("@/components/pattern-demos/ai-failure-retry.demo").then((module) => ({
          default: module.FailureAndRetry,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "long-conversation": dynamic(
      () =>
        import("@/components/pattern-demos/ai-long-conversation.demo").then((module) => ({
          default: module.LongConversation,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "basic-answer": dynamic(
      () =>
        import("@/components/pattern-demos/ai-basic-answer.demo").then((module) => ({
          default: module.BasicAnswer,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "coding-agent": dynamic(
      () =>
        import("@/components/pattern-demos/ai-coding-agent.demo").then((module) => ({
          default: module.CodingAgent,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    composer: dynamic(
      () =>
        import("@/components/pattern-demos/ai-composer.demo").then((module) => ({
          default: module.Composer,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    queue: dynamic(
      () =>
        import("@/components/pattern-demos/ai-queue.demo").then((module) => ({
          default: module.QueueFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    subagent: dynamic(
      () =>
        import("@/components/pattern-demos/ai-subagent.demo").then((module) => ({
          default: module.SubagentDelegation,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    context: dynamic(
      () =>
        import("@/components/pattern-demos/ai-context.demo").then((module) => ({
          default: module.ContextBudget,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "file-changes": dynamic(
      () =>
        import("@/components/pattern-demos/ai-file-changes.demo").then((module) => ({
          default: module.FileChanges,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "test-results": dynamic(
      () =>
        import("@/components/pattern-demos/ai-test-results.demo").then((module) => ({
          default: module.TestResultsFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    suggestion: dynamic(
      () =>
        import("@/components/pattern-demos/ai-suggestion.demo").then((module) => ({
          default: module.SuggestionPrompts,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "stack-trace": dynamic(
      () =>
        import("@/components/pattern-demos/ai-stack-trace.demo").then((module) => ({
          default: module.StackTraceFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    checkpoint: dynamic(
      () =>
        import("@/components/pattern-demos/ai-checkpoint.demo").then((module) => ({
          default: module.CheckpointFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    task: dynamic(
      () =>
        import("@/components/pattern-demos/ai-task.demo").then((module) => ({
          default: module.TaskFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
    "permission-mode": dynamic(
      () =>
        import("@/components/pattern-demos/ai-permission-mode.demo").then((module) => ({
          default: module.PermissionModeFlow,
        })),
      { ssr: false, loading: PatternLoading },
    ),
  },
};

/**
 * Lazy real preview for a pattern card: mounts the localized scripted scenario
 * only once the card approaches the viewport. The scenario's own in-view
 * observer pauses its timeline offscreen, and unmounting the card clears its
 * timers. Under reduced motion the scenario stays idle; the inert stage hides
 * its Play/Next-step control row because the preview cannot be operated.
 */
export function PatternPreviewSlot({ slug, locale }: { slug: string; locale: Locale }) {
  const { ref, visible } = useNearViewport<HTMLDivElement>();
  const Demo = visible ? (PATTERN_DEMOS[locale][slug as PatternSlug] ?? null) : null;

  return (
    <div
      ref={ref}
      data-catalog-slot={`pattern:${slug}`}
      className="flex h-full w-full items-start justify-center [&_[data-ai-pattern-stage][data-motion='reduce']>div:first-child]:hidden"
    >
      {Demo ? <Demo /> : <PreviewSkeleton />}
    </div>
  );
}
