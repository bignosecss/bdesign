"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/** Stagger between newly arrived blur-in units, capped by the schedule backlog. */
export const BLUR_IN_STAGGER_MS = 40;
/** Latest time at which a pass of newly arrived units should finish animating. */
export const BLUR_IN_BACKLOG_MS = 320;
/** Compressed stagger floor so very large passes keep moving. */
export const BLUR_IN_MIN_STEP_MS = 4;
/** Fallback when the blur-in motion token is not compiled into the page. */
export const BLUR_IN_FALLBACK_DURATION_MS = 150;

/** Class consumed from chat.css for a newly arrived streaming unit. */
export const BLUR_IN_UNIT_CLASS = "bds-chat-blur-in";
/** Marks a unit that arrived in the current streaming pass. */
export const BLUR_IN_UNIT_ATTRIBUTE = "data-stream-blur";
/** Inline custom property read by `.bds-chat-blur-in`'s animation-delay. */
export const BLUR_IN_DELAY_PROPERTY = "--bds-chat-blur-delay";

export type StreamingBlurUnit = {
  index: number;
  text: string;
  /** UTF-16 offset where the unit starts in the source string. */
  start: number;
  /** UTF-16 offset where the unit ends in the source string. */
  end: number;
};

const CJK_GRAPHEME = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const WHITESPACE = /\s/u;

type GraphemeEntry = { segment: string; index: number };

function graphemeEntries(text: string): GraphemeEntry[] {
  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), ({ segment, index }) => ({
      segment,
      index,
    }));
  }
  const entries: GraphemeEntry[] = [];
  let index = 0;
  for (const segment of Array.from(text)) {
    entries.push({ segment, index });
    index += segment.length;
  }
  return entries;
}

/**
 * Splits streamed plain text into word units, and into one unit per grapheme
 * for CJK scripts. Whitespace stays attached to the unit before it, so a word
 * and its trailing space never animate as two separate beats. Offsets are
 * UTF-16 code-unit offsets into `text`.
 */
export function segmentStreamingUnits(text: string): StreamingBlurUnit[] {
  if (!text) return [];

  const units: { text: string; start: number; end: number; cjk: boolean }[] = [];
  let current: { text: string; start: number; end: number; cjk: boolean } | null = null;

  const flush = () => {
    if (current) {
      units.push(current);
      current = null;
    }
  };

  for (const { segment, index } of graphemeEntries(text)) {
    const end = index + segment.length;
    if (WHITESPACE.test(segment)) {
      if (!current) current = { text: "", start: index, end: index, cjk: false };
      current.text += segment;
      current.end = end;
      // A trailing space closes a word unit; CJK units stay open until the
      // next grapheme so "界 " travels as one beat.
      if (!current.cjk) flush();
      continue;
    }

    if (CJK_GRAPHEME.test(segment)) {
      flush();
      current = { text: segment, start: index, end, cjk: true };
      continue;
    }

    if (!current) {
      current = { text: segment, start: index, end, cjk: false };
    } else if (current.cjk) {
      flush();
      current = { text: segment, start: index, end, cjk: false };
    } else {
      current.text += segment;
      current.end = end;
    }
  }
  flush();

  return units.map((unit, index) => ({ index, ...unit }));
}

/**
 * Computes the per-unit animation delays for one streaming pass: 40ms apart,
 * compressed so the last unit finishes by `BLUR_IN_BACKLOG_MS`, with a 4ms
 * minimum step. Deterministic so tests can assert the schedule directly.
 */
export function blurInDelays(count: number, duration = BLUR_IN_FALLBACK_DURATION_MS): number[] {
  if (count <= 0) return [];
  if (count === 1) return [0];
  const maxDelay = Math.max(0, BLUR_IN_BACKLOG_MS - duration);
  const step = Math.min(BLUR_IN_STAGGER_MS, Math.max(BLUR_IN_MIN_STEP_MS, maxDelay / (count - 1)));
  return Array.from({ length: count }, (_, index) => Math.round(index * step));
}

/** Inline style carrying one unit's blur-in delay to chat.css. */
export function blurInUnitStyle(delayMs: number): CSSProperties {
  return { [BLUR_IN_DELAY_PROPERTY]: `${delayMs}ms` } as CSSProperties;
}

export type StreamingBlurTracker = {
  /** UTF-16 length of the text that was already stable before this pass. */
  prefixLength: number;
  /** Changes only when the source is replaced, so new spans remount once. */
  generation: number;
};

type CommittedBlurState = {
  source: string;
  prefixLength: number;
  generation: number;
};

/**
 * Tracks which part of a growing streamed string is new. Prefix growth marks
 * only the appended suffix; a replacement resets the prefix and bumps the
 * generation; when animation is off (finished or reduced motion) the whole
 * string becomes stable so it never replays later.
 */
export function useStreamingBlurTracker(source: string, animate: boolean): StreamingBlurTracker {
  const committedRef = useRef<CommittedBlurState | null>(null);
  const committed = committedRef.current;
  let next: CommittedBlurState;

  if (!animate) {
    next = {
      source,
      prefixLength: source.length,
      generation: committed?.generation ?? 0,
    };
  } else if (!committed) {
    next = { source, prefixLength: 0, generation: 0 };
  } else if (source === committed.source) {
    next = committed;
  } else if (source.startsWith(committed.source)) {
    next = {
      source,
      prefixLength: committed.source.length,
      generation: committed.generation,
    };
  } else if (committed.source.startsWith(source)) {
    next = { source, prefixLength: source.length, generation: committed.generation };
  } else {
    next = { source, prefixLength: 0, generation: committed.generation + 1 };
  }

  useEffect(() => {
    committedRef.current = next;
  });

  return { prefixLength: next.prefixLength, generation: next.generation };
}

/** Reads a `--motion-<name>-duration` token from the element, with a fallback. */
export function useMotionMilliseconds(
  name: string,
  fallback: number,
  ref: { current: Element | null },
): number {
  const [value, setValue] = useState(fallback);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof getComputedStyle !== "function") return;
    const raw = getComputedStyle(node).getPropertyValue(`--motion-${name}-duration`).trim();
    const parsed = Number.parseFloat(raw);
    if (Number.isFinite(parsed) && parsed > 0) setValue(parsed);
  }, [name, ref]);

  return value;
}
