export type StreamHandle = {
  cancel: () => void;
};

export type StreamOptions = {
  /** Number of grapheme clusters delivered per tick. */
  chunkSize?: number;
  /** Delay between ticks in milliseconds. */
  intervalMs?: number;
};

/**
 * Deliver a scripted reply in chunks. Reduced motion delivers the full text
 * on the next task so completion still settles asynchronously. cancel() stops
 * future chunks and suppresses onDone, leaving status ownership to the caller.
 */
export function streamText(
  text: string,
  onChunk: (chunk: string) => void,
  onDone: () => void,
  options: StreamOptions = {},
): StreamHandle {
  const characters = Array.from(text);
  const chunkSize = options.chunkSize ?? 3;
  const intervalMs = options.intervalMs ?? 20;
  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced || characters.length === 0) {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      if (characters.length > 0) onChunk(text);
      onDone();
    }, 0);
    return {
      cancel: () => {
        cancelled = true;
        window.clearTimeout(timer);
      },
    };
  }

  let index = 0;
  let timer = 0;
  let stopped = false;

  const tick = () => {
    if (stopped) return;
    const next = characters.slice(index, index + chunkSize).join("");
    index += chunkSize;
    if (next) onChunk(next);
    if (index >= characters.length) {
      stopped = true;
      onDone();
      return;
    }
    timer = window.setTimeout(tick, intervalMs);
  };

  timer = window.setTimeout(tick, intervalMs);
  return {
    cancel: () => {
      stopped = true;
      window.clearTimeout(timer);
    },
  };
}
