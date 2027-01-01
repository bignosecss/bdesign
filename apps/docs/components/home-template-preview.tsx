import type { HomeContent } from "@/content/types";
import { localePath, type Locale } from "@/lib/i18n";
import { templateShotPath } from "@/lib/template-media";
import Link from "next/link";

/**
 * Home proof window: the AI Chat template as a framed, theme-aware screenshot
 * directly below the hero. It shares the template gallery's light/dark shots
 * (`.template-shot` in globals.css) and links to the live template instead of
 * embedding the app iframe, keeping the landing static and fast.
 */
export function HomeTemplatePreview({
  content,
  locale,
}: {
  content: HomeContent["templatePreview"];
  locale: Locale;
}) {
  const alt = content.alt;
  return (
    <section aria-labelledby="home-template-title" className="mt-8 sm:mt-10">
      <div className="mx-auto flex w-full max-w-[70rem] flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2 id="home-template-title" className="font-mono text-caption text-content-tertiary">
            {content.label}
          </h2>
          <Link
            href={localePath(locale, "/templates/ai-chat")}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-label-md text-accent-text underline decoration-border-strong underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {content.linkLabel}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-default p-1.5 sm:p-2">
          <img
            className="template-shot template-shot-light w-full rounded-xl"
            src={templateShotPath(locale, "light")}
            alt={alt}
            width={1440}
            height={900}
            fetchPriority="high"
            decoding="async"
          />
          <img
            className="template-shot template-shot-dark w-full rounded-xl"
            src={templateShotPath(locale, "dark")}
            alt={alt}
            width={1440}
            height={900}
            loading="lazy"
            fetchPriority="low"
            decoding="async"
            data-md-ignore
          />
        </div>
      </div>
    </section>
  );
}
