"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

type PlaybackState = {
  playing: boolean;
  reducedMotion: boolean;
  setPlaying: (playing: boolean) => void;
};

const PlaybackContext = createContext<PlaybackState | null>(null);

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * Page-level playback for the vocabulary demos.
 *
 * The demos loop forever, so WCAG 2.2.2 requires a visible pause control;
 * `prefers-reduced-motion` starts the page paused instead of removing the
 * control. Timers stop when `playing` is false; CSS loops pause through the
 * `data-playing` attribute on the grid.
 */
export function PlaybackProvider({ children }: { children: ReactNode }) {
  const [playing, setPlayingState] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION);
    const apply = () => {
      setReducedMotion(query.matches);
      if (query.matches) setPlayingState(false);
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  const setPlaying = useCallback((next: boolean) => {
    setPlayingState(next);
  }, []);

  const value = useMemo(
    () => ({ playing, reducedMotion, setPlaying }),
    [playing, reducedMotion, setPlaying],
  );

  return <PlaybackContext.Provider value={value}>{children}</PlaybackContext.Provider>;
}

export function usePlayback() {
  const value = useContext(PlaybackContext);
  if (!value) throw new Error("usePlayback must be used inside PlaybackProvider");
  return value;
}

/**
 * Pauses auto-looping demos while their stage is offscreen. The observer starts
 * slightly before the stage enters the viewport so a demo is already at its
 * seeded state when the user scrolls to it.
 */
export function useInView(ref: RefObject<Element | null>, rootMargin = "200px") {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
