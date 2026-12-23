"use client";

import { Badge, Button, Chip } from "@bignosecss/bdesign-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ANCHOR_JUMP_EVENT, replaceHash } from "@/lib/docs-events";
import {
  chatCategories,
  chatTerms,
  getChatTerm,
  type ChatCategoryId,
  type ChatTerm,
} from "@/lib/chat-vocabulary";
import { chatDemos } from "./chat-demos";
import { PlaybackProvider, useInView, usePlayback } from "./playback";

type Filter = ChatCategoryId | "all";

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
  if (item === "ChatMessageRail") return "/docs/components/chat-message-rail";
  // Chat parts are documented on the family page, not as standalone entries.
  if (item.startsWith("Chat")) return "/docs/components/chat";
  const slug = item
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
  return `/docs/components/${slug}`;
}

function Count({ value }: { value: number }) {
  return (
    <span className="ml-1 font-mono text-caption text-current" aria-hidden="true">
      {value}
    </span>
  );
}

function TermCard({
  term,
  playing,
  onJump,
}: {
  term: ChatTerm;
  playing: boolean;
  onJump: (id: string) => void;
}) {
  const Demo = chatDemos[term.id];
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef);
  const demoPlaying = playing && inView;

  return (
    <article
      id={term.id}
      aria-labelledby={`${term.id}-title`}
      data-term={term.id}
      className={cn(
        "flex min-w-0 scroll-mt-32 flex-col gap-3 rounded-lg border border-border-default bg-surface-default p-4",
        term.wide && "lg:col-span-2",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={`${term.id}-title`} lang="en" className="text-headline-sm text-content-primary">
            {term.term}
          </h2>
          <p lang="en" className="mt-1 text-label-sm text-content-tertiary">
            {term.aliases.join(" · ")}
          </p>
        </div>
        <Badge tone="neutral" lang="en">
          {categoryLabel(term.category)}
        </Badge>
      </div>

      <p className="text-body-sm text-content-secondary">{term.zh}</p>

      <div
        ref={stageRef}
        data-demo={term.id}
        data-playing={demoPlaying}
        className={cn(
          "relative flex min-h-44 items-center justify-center overflow-hidden rounded-lg border border-border-default bg-surface-muted p-5",
          term.wide && "min-h-56",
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

      <p className="border-t border-dashed border-border-default pt-2 font-mono text-label-sm text-content-tertiary">
        {term.impl}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-label-sm text-content-tertiary">Build with</span>
        {term.buildWith.map((item) => (
          <Button key={item} asChild variant="outlined" size="xs" className="font-mono">
            <Link href={buildWithHref(item)}>{item}</Link>
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-label-sm text-content-tertiary">Related</span>
        {term.related.map((id) => {
          const related = getChatTerm(id);
          if (!related) return null;
          return (
            <a
              key={id}
              href={`#${id}`}
              onClick={(event) => {
                event.preventDefault();
                onJump(id);
              }}
              className="rounded-sm text-label-sm text-accent-text underline decoration-border-strong underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              {related.term}
            </a>
          );
        })}
      </div>
    </article>
  );
}

function VocabularyGridInner() {
  const [filter, setFilter] = useState<Filter>("all");
  const { playing, reducedMotion, setPlaying } = usePlayback();

  const visible = useMemo(
    () => (filter === "all" ? chatTerms : chatTerms.filter((term) => term.category === filter)),
    [filter],
  );

  const counts = useMemo(() => {
    const result = new Map<Filter, number>();
    result.set("all", chatTerms.length);
    for (const category of chatCategories) {
      result.set(category.id, chatTerms.filter((term) => term.category === category.id).length);
    }
    return result;
  }, []);

  useEffect(() => {
    const scrollToTerm = (id: string) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document
            .getElementById(id)
            ?.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" });
        });
      });
    };
    const onAnchorJump = (event: Event) => {
      const id = (event as CustomEvent<{ id?: string }>).detail?.id;
      if (!id || !chatTerms.some((term) => term.id === id)) return;
      if (!document.getElementById(id)) setFilter("all");
      scrollToTerm(id);
    };
    window.addEventListener(ANCHOR_JUMP_EVENT, onAnchorJump);
    return () => window.removeEventListener(ANCHOR_JUMP_EVENT, onAnchorJump);
  }, [reducedMotion]);

  // Land on a term when arriving from another page with its hash (sidebar category links).
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash || !chatTerms.some((term) => term.id === hash)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document
          .getElementById(hash)
          ?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function jumpToTerm(id: string) {
    setFilter("all");
    replaceHash(id);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document
          .getElementById(id)
          ?.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" });
      });
    });
  }

  return (
    <div className="flex flex-col gap-5" data-testid="chat-vocabulary" data-playing={playing}>
      <nav
        aria-label="按类别筛选"
        className="sticky top-14 z-30 flex flex-wrap items-center gap-2 border-b border-border-default bg-surface-page/95 py-3 backdrop-blur"
      >
        <Chip selected={filter === "all"} onClick={() => setFilter("all")}>
          All
          <Count value={counts.get("all") ?? 0} />
        </Chip>
        {chatCategories.map((category) => (
          <Chip
            key={category.id}
            selected={filter === category.id}
            onClick={() => setFilter(category.id)}
          >
            {category.label}
            <Count value={counts.get(category.id) ?? 0} />
          </Chip>
        ))}

        <div className="ml-auto flex flex-wrap items-center gap-3">
          <span className="text-label-sm text-content-tertiary" aria-live="polite">
            {visible.length} terms
          </span>
          <Button type="button" variant="outlined" size="sm" onClick={() => setPlaying(!playing)}>
            {playing ? "暂停所有演示" : "播放所有演示"}
          </Button>
        </div>
      </nav>

      {reducedMotion ? (
        <p className="text-body-sm text-content-secondary">
          检测到系统开启了“减少动态”，演示已暂停；按“播放所有演示”可以手动查看。
        </p>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        {visible.map((term) => (
          <TermCard key={term.id} term={term} playing={playing} onJump={jumpToTerm} />
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border-default p-6 text-center text-body-sm text-content-secondary">
          这个分类还没有词条。
        </p>
      ) : null}
    </div>
  );
}

export function VocabularyGrid() {
  return (
    <PlaybackProvider>
      <VocabularyGridInner />
    </PlaybackProvider>
  );
}
