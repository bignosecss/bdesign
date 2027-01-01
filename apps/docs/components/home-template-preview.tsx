import type { HomeContent } from "@/content/types";
import { localePath, type Locale } from "@/lib/i18n";
import { templateShotPath } from "@/lib/template-media";
import Link from "next/link";

/**
 * Home template window: the AI Chat template as a theme-aware screenshot
 * directly below the hero. The screenshot owns the single surface — no outer
 * border, padding or mat — so its page background matches the docs canvas once
 * captured with the current tokens. It shares the template gallery's light/dark
 * shots (`.template-shot` in globals.css) and links to the live template.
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
    <div data-template-preview="" className="mx-auto mt-8 w-full max-w-[70rem] sm:mt-10">
      <Link
        href={localePath(locale, "/templates/ai-chat")}
        aria-label={content.linkLabel}
        className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring"
      >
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
      </Link>
    </div>
  );
}
