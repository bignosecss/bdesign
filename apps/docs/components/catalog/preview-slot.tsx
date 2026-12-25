"use client";

import { LazyDemo } from "@/components/lazy-demo";
import { useEffect, useRef, useState } from "react";

/** Decorative placeholder shown only before a preview mounts or while its chunk loads. */
export function PreviewSkeleton() {
  return (
    <span
      data-catalog-skeleton=""
      aria-hidden="true"
      className="h-5 w-24 rounded-full bg-surface-muted"
    />
  );
}

/**
 * Reports when a catalog preview slot approaches the viewport. Cards start as
 * a cheap skeleton and only import/mount their demo chunk once the observer
 * fires, so the 33 previews are not fetched on initial page load.
 */
export function useNearViewport<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || visible) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return { ref, visible };
}

/**
 * Lazy live preview for a component card: mounts the first localized demo
 * through LazyDemo only after its slot approaches the viewport. Unmounting the
 * card list (Preview to Index) drops the demo subtree and its timers.
 */
export function ComponentPreviewSlot({ component, demo }: { component: string; demo: string }) {
  const { ref, visible } = useNearViewport<HTMLDivElement>();

  return (
    <div
      ref={ref}
      data-catalog-slot={component}
      className="flex max-w-full items-center justify-center"
    >
      {visible && demo ? <LazyDemo component={component} name={demo} /> : <PreviewSkeleton />}
    </div>
  );
}
