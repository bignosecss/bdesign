"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { usePrefersReducedMotion } from "../../lib/chat-shared";
import {
  BLUR_IN_FALLBACK_DURATION_MS,
  BLUR_IN_UNIT_CLASS,
  blurInDelays,
  blurInUnitStyle,
  segmentStreamingUnits,
  useMotionMilliseconds,
  useStreamingBlurTracker,
} from "../../lib/streaming-blur";

function Caret() {
  return (
    <span
      data-chat-caret=""
      aria-hidden="true"
      className="ml-1 inline-block h-4 w-2 bg-content-primary align-text-bottom motion-safe:animate-chat-caret motion-reduce:animate-none"
    />
  );
}

export type StreamingTextSegment = {
  /** Stable segment key. */
  id: string;
  /** Visible segment content. */
  content: ReactNode;
  /** Marks a segment that just committed a markdown token. */
  emphasis?: boolean;
};

export type StreamingTextProps = {
  /** Presentation mode: fade, caret, typewriter, blur-in or markdown. */
  variant: "fade" | "caret" | "typewriter" | "blur-in" | "markdown";
  /** Fade: committed blocks, oldest first. */
  blocks?: string[];
  /** Blur-in, caret and typewriter: the text to reveal. */
  text?: string;
  /** Blur-in and caret: whether text is still arriving. */
  streaming?: boolean;
  /** Blur-in: whether streaming shows the trailing caret. Defaults to true. */
  caret?: boolean;
  /** Typewriter: characters visible on mount. */
  initialCharacters?: number;
  /** Typewriter: pause the cadence without losing the revealed text. */
  playing?: boolean;
  /** Typewriter: fires once when the whole text is visible. */
  onComplete?: () => void;
  /** Markdown: committed segments, in order. */
  segments?: StreamingTextSegment[];
  /** Extra classes merged onto the rendered text root. */
  className?: string;
};

const STREAMING_VARIANT_CLASSES: Record<StreamingTextProps["variant"], string> = {
  fade: "",
  caret: "",
  typewriter: "",
  "blur-in": "",
  markdown: "",
};

/**
 * The five streaming presentations. New fade blocks resolve with the
 * `stream-in` token; newly arrived `blur-in` plain-text units resolve with
 * `blur-in` and never replay once shown; the caret blinks with `caret-blink`;
 * the typewriter reads its cadence from `typewriter`; committed markdown
 * flashes once.
 */
export function StreamingText({
  variant,
  blocks = [],
  text = "",
  streaming = false,
  caret = true,
  initialCharacters = 0,
  playing = true,
  onComplete,
  segments = [],
  className,
}: StreamingTextProps) {
  const reducedMotion = usePrefersReducedMotion();
  const nodeRef = useRef<HTMLParagraphElement>(null);
  const cadence = useMotionMilliseconds("typewriter", 45, nodeRef);
  const blurDuration = useMotionMilliseconds("blur-in", BLUR_IN_FALLBACK_DURATION_MS, nodeRef);
  const blurActive = variant === "blur-in" && streaming && !reducedMotion;
  const blurTracker = useStreamingBlurTracker(variant === "blur-in" ? text : "", blurActive);
  const [visibleCharacters, setVisibleCharacters] = useState(() =>
    Math.min(Math.max(initialCharacters, 0), text.length),
  );
  const completedRef = useRef(false);
  const lastTextRef = useRef(text);

  useEffect(() => {
    if (lastTextRef.current === text) return;
    lastTextRef.current = text;
    completedRef.current = false;
    setVisibleCharacters(Math.min(Math.max(initialCharacters, 0), text.length));
  }, [text, initialCharacters]);

  useEffect(() => {
    if (reducedMotion) setVisibleCharacters(text.length);
  }, [reducedMotion, text]);

  useEffect(() => {
    if (variant !== "typewriter" || reducedMotion || !playing) return;
    if (visibleCharacters >= text.length) return;
    const timer = setTimeout(() => {
      setVisibleCharacters((count) => Math.min(count + 1, text.length));
    }, cadence);
    return () => clearTimeout(timer);
  }, [variant, reducedMotion, playing, visibleCharacters, text.length, cadence]);

  useEffect(() => {
    if (variant !== "typewriter") return;
    if (visibleCharacters < text.length) {
      completedRef.current = false;
      return;
    }
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete?.();
  }, [variant, visibleCharacters, text.length, onComplete]);

  if (variant === "fade") {
    return (
      <div className={cn("flex flex-col gap-3", STREAMING_VARIANT_CLASSES.fade, className)}>
        {blocks.map((block, index) => (
          <p
            key={index}
            className="text-body-md leading-5 text-content-primary transition-opacity duration-[var(--motion-stream-in-duration)] ease-[var(--motion-stream-in-timing-function)] starting:opacity-0 motion-reduce:transition-none motion-reduce:starting:opacity-100 motion-reduce:opacity-100"
          >
            {block}
          </p>
        ))}
      </div>
    );
  }

  if (variant === "caret") {
    return (
      <p
        className={cn(
          "text-body-sm leading-5 text-content-primary",
          STREAMING_VARIANT_CLASSES.caret,
          className,
        )}
      >
        {text}
        {streaming ? <Caret /> : null}
      </p>
    );
  }

  if (variant === "typewriter") {
    return (
      <p
        ref={nodeRef}
        data-variant="typewriter"
        className={cn(
          "text-body-sm leading-5 text-content-primary",
          STREAMING_VARIANT_CLASSES.typewriter,
          className,
        )}
      >
        {text.slice(0, visibleCharacters)}
        {visibleCharacters < text.length ? <Caret /> : null}
      </p>
    );
  }

  if (variant === "blur-in") {
    const units = segmentStreamingUnits(text);
    const newStartIndex = blurActive
      ? units.findIndex((unit) => unit.start >= blurTracker.prefixLength)
      : -1;
    const newCount = newStartIndex === -1 ? 0 : units.length - newStartIndex;
    const delays = blurInDelays(newCount, blurDuration);

    return (
      <p
        ref={nodeRef}
        className={cn(
          "text-body-sm leading-5 text-content-primary",
          STREAMING_VARIANT_CLASSES["blur-in"],
          className,
        )}
      >
        {units.map((unit, index) => {
          const key = `${blurTracker.generation}-${unit.index}`;
          if (newStartIndex !== -1 && index >= newStartIndex) {
            return (
              <span
                key={key}
                className={BLUR_IN_UNIT_CLASS}
                data-stream-blur=""
                style={blurInUnitStyle(delays[index - newStartIndex] ?? 0)}
              >
                {unit.text}
              </span>
            );
          }
          return <span key={key}>{unit.text}</span>;
        })}
        {streaming && caret ? <Caret /> : null}
      </p>
    );
  }

  return (
    <p
      className={cn(
        "text-body-sm leading-5 text-content-primary",
        STREAMING_VARIANT_CLASSES.markdown,
        className,
      )}
    >
      {segments.map((segment) =>
        segment.emphasis ? (
          <strong
            key={segment.id}
            className="rounded-sm font-semibold motion-safe:animate-chat-markdown-flash motion-reduce:bg-accent-container"
          >
            {segment.content}
          </strong>
        ) : (
          <span key={segment.id}>{segment.content}</span>
        ),
      )}
    </p>
  );
}
