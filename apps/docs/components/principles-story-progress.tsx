"use client";

import { useEffect } from "react";

const PIN_QUERY =
  "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

/**
 * Marks the active principle step while the story is pinned so the copy, numeral,
 * and stage can run clock-based transitions (the rail stays scroll-driven in CSS).
 * The active step changes only when crossing a quarter of the track dwell.
 */
export function PrinciplesStoryProgress({ steps }: { steps: number }) {
  useEffect(() => {
    const story = document.getElementById("principles");
    const track = story?.querySelector<HTMLElement>(".bd-story__track");
    if (!story || !track || steps < 1) return;

    const media = window.matchMedia(PIN_QUERY);
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!media.matches) {
        if (story.dataset.activeStep !== "1") story.dataset.activeStep = "1";
        return;
      }
      const rect = track.getBoundingClientRect();
      const dwell = rect.height - window.innerHeight;
      const progress = dwell > 0 ? Math.min(1, Math.max(0, -rect.top / dwell)) : 0;
      const step = Math.min(steps, Math.floor(progress * steps) + 1);
      if (story.dataset.activeStep !== String(step)) {
        story.dataset.activeStep = String(step);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const detach = () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const sync = () => {
      detach();
      if (media.matches) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
      }
      update();
    };

    media.addEventListener("change", sync);
    sync();

    return () => {
      media.removeEventListener("change", sync);
      detach();
    };
  }, [steps]);

  return null;
}
