"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TemplatePreview } from "@/components/templates/template-preview";
import type { HomeContent } from "@/content/types";
import { localePath, type Locale } from "@/lib/i18n";
import { templateAppPath, templateShotPath } from "@/lib/template-media";

const REVEAL_ROOT_MARGIN = "0px 0px -30% 0px";
const REVEAL_THRESHOLD = 0.35;
const LIVE_MIN_VIEWPORT = "(min-width: 768px)";

/**
 * Live home template window: a full-width poster links to the template until
 * the real AI Chat app is near the viewport; then the same-origin template
 * iframe fades in over it (theme and locale synced by TemplatePreview) so the
 * landing shows the actual workspace, not only a picture. The screenshot owns
 * the single surface — no outer border, padding or mat — and the section
 * settles on scroll with a view-timeline scale (globals.css `.home-template-reveal`).
 */
export function HomeTemplatePreview({
  content,
  locale,
}: {
  content: HomeContent["templatePreview"];
  locale: Locale;
}) {
  const alt = content.alt;
  const [shouldLoad, setShouldLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = mediaRef.current;
    if (!node) return;
    // Below tablet width the app's own layout is too cramped in a 16:10 window; keep the poster link.
    if (!window.matchMedia(LIVE_MIN_VIEWPORT).matches) return;
    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            observer.disconnect();
          }
        }
      },
      { rootMargin: REVEAL_ROOT_MARGIN, threshold: REVEAL_THRESHOLD },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const poster = (
    <>
      <img
        className="template-shot template-shot-light h-full w-full object-cover"
        src={templateShotPath(locale, "light")}
        alt={alt}
        width={1440}
        height={900}
        fetchPriority="high"
        decoding="async"
      />
      <img
        className="template-shot template-shot-dark h-full w-full object-cover"
        src={templateShotPath(locale, "dark")}
        alt={alt}
        width={1440}
        height={900}
        loading="lazy"
        fetchPriority="low"
        decoding="async"
        data-md-ignore
      />
    </>
  );

  return (
    <div
      data-template-preview=""
      data-ready={ready ? "" : undefined}
      className="home-template-reveal mt-8 w-full sm:mt-10"
    >
      <div
        ref={mediaRef}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-surface-page"
      >
        {ready ? (
          <div aria-hidden="true" className="absolute inset-0">
            {poster}
          </div>
        ) : (
          <Link
            href={localePath(locale, "/templates/ai-chat")}
            aria-label={content.linkLabel}
            className="absolute inset-0 z-10 block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring"
          >
            {poster}
          </Link>
        )}
        {shouldLoad ? (
          <div
            className={`absolute inset-0 z-20 transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none ${
              ready ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={ready ? undefined : true}
            inert={!ready}
          >
            <TemplatePreview
              locale={locale}
              src={templateAppPath(locale)}
              title={content.iframeTitle}
              onReady={() => setReady(true)}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
