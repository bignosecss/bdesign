"use client";

import { Button } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { useRef, type ComponentType } from "react";
import { cn } from "@/lib/cn";
import {
  chatCategories,
  chatComponentSlug,
  chatTermsForComponent,
  getChatTerm,
  type ChatCategoryId,
  type ChatTerm,
} from "@/lib/chat-vocabulary";
import { chatDemos } from "./chat-demos";
import { PlaybackProvider, useInView, usePlayback } from "./playback";

function categoryLabel(id: ChatCategoryId) {
  return chatCategories.find((category) => category.id === id)?.label ?? id;
}

function buildWithHref(item: string) {
  if (item.startsWith("--motion-")) return "/docs/foundations/motion";
  if (item.startsWith("--elevation-")) return "/docs/foundations/elevation";
  if (item.startsWith("--text-") || item.startsWith("--font-"))
    return "/docs/foundations/typography";
  if (item.startsWith("--rounded-")) return "/docs/foundations/radius";
  if (item.startsWith("--spacing-")) return "/docs/foundations/spacing";
  if (item.startsWith("--")) return "/docs/foundations/color";
  return `/docs/components/${chatComponentSlug(item)}`;
}

function TermCard({ term, playing }: { term: ChatTerm; playing: boolean }) {
  const Demo = chatDemos[term.id] as ComponentType<{ playing: boolean }> | undefined;
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef);
  const demoPlaying = playing && inView;

  return (
    <article
      id={term.id}
      aria-labelledby={`${term.id}-title`}
      data-term={term.id}
      className="flex min-w-0 scroll-mt-32 flex-col gap-3 border-t border-border-default pt-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={`${term.id}-title`} lang="en" className="text-headline-sm text-content-primary">
            {term.term}
          </h3>
          <p lang="en" className="mt-1 text-label-sm text-content-tertiary">
            {term.aliases.join(" · ")}
          </p>
        </div>
        <span lang="en" className="shrink-0 text-caption text-content-secondary">
          {categoryLabel(term.category)}
        </span>
      </div>

      <p className="text-body-sm text-content-secondary">{term.zh}</p>

      <div
        ref={stageRef}
        data-demo={term.id}
        data-playing={demoPlaying}
        data-md-ignore
        className={cn(
          "relative flex min-w-0 items-center justify-center overflow-hidden rounded-lg bg-surface-muted p-4",
          term.wide ? "min-h-56" : "min-h-44",
        )}
      >
        {Demo ? (
          <Demo playing={demoPlaying} />
        ) : (
          <p className="text-body-sm text-error-base">示例 {term.id} 没有注册。</p>
        )}
      </div>

      <p className="text-body-sm text-content-secondary">{term.note}</p>

      <div className="rounded-md bg-surface-muted p-3">
        <p className="text-label-sm text-content-secondary">Say this</p>
        <p lang="en" className="mt-1 text-body-sm text-content-primary">
          “{term.sayThis}”
        </p>
      </div>

      <p className="font-mono text-label-sm text-content-tertiary">{term.impl}</p>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-label-sm text-content-tertiary">Build with</span>
        {term.buildWith.map((item) => (
          <Link
            key={item}
            href={buildWithHref(item)}
            className="rounded-sm font-mono text-label-sm text-accent-text underline decoration-border-strong underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {item}
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-label-sm text-content-tertiary">Related</span>
        {term.related.map((id) => {
          const related = getChatTerm(id);
          if (!related) return null;
          return (
            <Link
              key={id}
              href={`/docs/components/${chatComponentSlug(related.component)}#${id}`}
              className="rounded-sm text-label-sm text-accent-text underline decoration-border-strong underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              {related.term}
            </Link>
          );
        })}
      </div>
    </article>
  );
}

function VocabularySectionInner({ component }: { component: string }) {
  const { playing, reducedMotion, setPlaying } = usePlayback();
  const terms = chatTermsForComponent(component);

  return (
    <div className="flex flex-col gap-5" data-testid="chat-vocabulary" data-playing={playing}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-label-sm text-content-tertiary" aria-live="polite">
          {terms.length} {terms.length === 1 ? "term" : "terms"}
        </span>
        <div className="ml-auto">
          <Button
            type="button"
            variant="text"
            size="sm"
            className="h-7 rounded-sm px-2 text-label-sm"
            onClick={() => setPlaying(!playing)}
          >
            {playing ? "暂停所有演示" : "播放所有演示"}
          </Button>
        </div>
      </div>

      {reducedMotion ? (
        <p className="text-body-sm text-content-secondary">
          检测到系统开启了“减少动态”，演示已暂停；按“播放所有演示”可以手动查看。
        </p>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-6">
        {terms.map((term) => (
          <TermCard key={term.id} term={term} playing={playing} />
        ))}
      </div>
    </div>
  );
}

/**
 * Docs-level vocabulary cards for one component page. Terms are looked up by
 * the owning component name; playback, replay and reduced-motion handling are
 * shared with the original vocabulary gallery.
 */
export function VocabularySection({ component }: { component: string }) {
  if (chatTermsForComponent(component).length === 0) return null;
  return (
    <PlaybackProvider>
      <VocabularySectionInner component={component} />
    </PlaybackProvider>
  );
}
