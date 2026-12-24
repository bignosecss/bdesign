/**
 * Scroll-spy lock for programmatic anchor jumps.
 *
 * A smooth scroll passes through every section between the current position and
 * the target, so the scroll-spy would mark intermediate sections active. The lock
 * suppresses those reads until the scroll settles. It does not trust the
 * `scrollIntoView` promise, which resolves before the root scroller finishes in
 * Chrome; it settles on `scrollend`, or on a quiet period after the last scroll
 * event when `scrollend` is unavailable. A newer jump, user input, or dispose
 * cancels the operation without calling `onSettle`, so a stale operation cannot
 * overwrite a newer target.
 */
export type ProgrammaticScrollLockOptions = {
  /** Document that receives `scrollend` for root scrolling. */
  document: Document;
  /** Window that receives `scroll`, input takeover events and `scrollend`. */
  window: Window;
  /** Quiet period after the last scroll event while waiting for `scrollend`. */
  idleMs?: number;
  /** Called once when the active jump finishes on its own. */
  onSettle?: (id: string) => void;
  /** Called after user input releases an active jump so the caller can resync. */
  onUserTakeover?: (id: string) => void;
};

export type ProgrammaticScrollStartOptions = {
  /** Anchor id recorded for the in-flight jump. */
  id: string;
  /** Defaults to `smooth`; pass `auto` under reduced motion. */
  behavior?: ScrollBehavior;
};

export type ProgrammaticScrollLock = {
  /** Scroll `element` into view and hold the lock until the scroll settles. */
  start(element: Element, options: ProgrammaticScrollStartOptions): void;
  /** True while the spy must not update from viewport geometry. */
  isLocked(): boolean;
  /** Anchor id of the in-flight jump, or null. */
  activeId(): string | null;
  /** Cancel the in-flight jump silently (no callbacks). */
  cancel(): void;
  /** Cancel the in-flight jump and detach all listeners. */
  dispose(): void;
};

const DEFAULT_IDLE_MS = 100;

export function createProgrammaticScrollLock(
  options: ProgrammaticScrollLockOptions,
): ProgrammaticScrollLock {
  const { document, window } = options;
  const idleMs = options.idleMs ?? DEFAULT_IDLE_MS;
  let active: { id: string; token: symbol } | null = null;
  let idle: ReturnType<typeof setTimeout> | undefined;
  let detach: (() => void) | null = null;

  const release = () => {
    if (idle !== undefined) {
      clearTimeout(idle);
      idle = undefined;
    }
    detach?.();
    detach = null;
    active = null;
  };

  const start = (element: Element, startOptions: ProgrammaticScrollStartOptions) => {
    // A new jump supersedes the previous one; its pending settle must not fire.
    release();
    const { id } = startOptions;
    const token = Symbol(id);
    active = { id, token };
    const isCurrent = () => active?.token === token;

    const settle = () => {
      if (!isCurrent()) return;
      release();
      options.onSettle?.(id);
    };
    const hasScrollEnd = "onscrollend" in window;
    const clearIdle = () => {
      if (idle !== undefined) {
        clearTimeout(idle);
        idle = undefined;
      }
    };
    const armIdle = () => {
      clearIdle();
      idle = setTimeout(settle, idleMs);
    };
    const onScroll = () => {
      if (!isCurrent()) return;
      // Browsers that fire scrollend end the jump explicitly. Once scrolling
      // starts, a slow frame gap must not settle early and leak intermediate
      // sections into the scroll-spy; keep the idle timer only for the
      // already-at-target case or browsers without scrollend.
      if (hasScrollEnd) clearIdle();
      else armIdle();
    };
    const onScrollEnd = () => {
      if (isCurrent()) settle();
    };
    const onTakeover = () => {
      if (!isCurrent()) return;
      release();
      options.onUserTakeover?.(id);
    };

    document.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onTakeover, { passive: true });
    window.addEventListener("touchmove", onTakeover, { passive: true });
    window.addEventListener("keydown", onTakeover);
    detach = () => {
      document.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onTakeover);
      window.removeEventListener("touchmove", onTakeover);
      window.removeEventListener("keydown", onTakeover);
    };
    // Covers an already-at-target jump, where no scroll event will ever fire.
    armIdle();
    try {
      element.scrollIntoView({ behavior: startOptions.behavior ?? "smooth", block: "start" });
    } catch (error) {
      release();
      throw error;
    }
  };

  return {
    start,
    isLocked: () => active !== null,
    activeId: () => active?.id ?? null,
    cancel: release,
    dispose: release,
  };
}
