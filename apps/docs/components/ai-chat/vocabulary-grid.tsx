"use client";

import { Button } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { useRef, type ComponentType } from "react";
import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import {
  chatComponentSlug,
  chatTermsForComponent,
  getChatCategories,
  getChatTerm,
  type ChatTerm,
} from "@/lib/chat-vocabulary";
import { formatMessage, localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { chatDemos } from "./chat-demos";
import { PlaybackProvider, useInView, usePlayback } from "./playback";

function buildWithRoute(item: string) {
  if (item.startsWith("--motion-")) return "/docs/foundations/motion";
  if (item.startsWith("--elevation-")) return "/docs/foundations/elevation";
  if (item.startsWith("--text-") || item.startsWith("--font-"))
    return "/docs/foundations/typography";
  if (item.startsWith("--rounded-")) return "/docs/foundations/radius";
  if (item.startsWith("--spacing-")) return "/docs/foundations/spacing";
  if (item.startsWith("--")) return "/docs/foundations/color";
  return `/docs/components/${chatComponentSlug(item)}`;
}

function TermCard({
  term,
  playing,
  locale,
}: {
  term: ChatTerm;
  playing: boolean;
  locale: "en" | "zh-CN";
}) {
  const ui = getUi(locale);
  const categories = getChatCategories(locale);
  const categoryLabel =
    categories.find((category) => category.id === term.category)?.label ?? term.category;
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
        <span className="shrink-0 text-caption text-content-secondary">{categoryLabel}</span>
      </div>

      <p className="text-body-sm text-content-secondary">{term.description}</p>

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
          <p className="text-body-sm text-error-base">
            {formatMessage(ui.copy.missingDemoRegistered, { name: term.id })}
          </p>
        )}
      </div>

      <p className="text-body-sm text-content-secondary">{term.note}</p>

      <div className="rounded-md bg-surface-muted p-3">
        <p className="text-label-sm text-content-secondary">{ui.docs.vocabularySayThis}</p>
        <p lang="en" className="mt-1 text-body-sm text-content-primary">
          “{term.sayThis}”
        </p>
      </div>

      <p className="font-mono text-label-sm text-content-tertiary">{term.impl}</p>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-label-sm text-content-tertiary">{ui.docs.vocabularyBuildWith}</span>
        {term.buildWith.map((item) => (
          <Link
            key={item}
            href={localePath(locale, buildWithRoute(item))}
            className="rounded-sm font-mono text-label-sm text-accent-text underline decoration-border-strong underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {item}
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-label-sm text-content-tertiary">{ui.docs.vocabularyRelated}</span>
        {term.related.map((id) => {
          const related = getChatTerm(locale, id);
          if (!related) return null;
          return (
            <Link
              key={id}
              href={`${localePath(locale, `/docs/components/${chatComponentSlug(related.component)}`)}#${id}`}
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

function VocabularySectionInner({
  component,
  locale,
}: {
  component: string;
  locale: "en" | "zh-CN";
}) {
  const ui = getUi(locale);
  const { playing, reducedMotion, setPlaying } = usePlayback();
  const terms = chatTermsForComponent(locale, component);
  const countLabel = formatMessage(
    terms.length === 1 ? ui.docs.vocabularyTermCount : ui.docs.vocabularyTermsCount,
    { count: terms.length },
  );

  return (
    <div className="flex flex-col gap-5" data-testid="chat-vocabulary" data-playing={playing}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-label-sm text-content-tertiary" aria-live="polite">
          {countLabel}
        </span>
        <div className="ml-auto">
          <Button
            type="button"
            variant="text"
            size="sm"
            className="h-7 rounded-sm px-2 text-label-sm"
            onClick={() => setPlaying(!playing)}
          >
            {playing ? ui.docs.vocabularyPause : ui.docs.vocabularyPlay}
          </Button>
        </div>
      </div>

      {reducedMotion ? (
        <p className="text-body-sm text-content-secondary">{ui.docs.vocabularyReducedMotion}</p>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-6">
        {terms.map((term) => (
          <TermCard key={term.id} term={term} playing={playing} locale={locale} />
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
  const locale = useLocale();
  if (chatTermsForComponent(locale, component).length === 0) return null;
  return (
    <PlaybackProvider>
      <VocabularySectionInner component={component} locale={locale} />
    </PlaybackProvider>
  );
}
