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

/** Current playback state for a demo. Throws when used outside `PlaybackProvider`. */
export function usePlayback() {
  const value = useContext(PlaybackContext);
  if (!value) throw new Error("usePlayback must be used inside PlaybackProvider");
  return value;
}

/**
 * Reports whether a demo stage sits in the middle band of the viewport; demos
 * play only while it does. The negative margins keep pre-start and offscreen
 * work low. Demos pause when the stage leaves the band; on re-entry some
 * resume where they stopped and others restart from their seed.
 */
export function useInView(ref: RefObject<Element | null>, rootMargin = "-10% 0px -10% 0px") {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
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
