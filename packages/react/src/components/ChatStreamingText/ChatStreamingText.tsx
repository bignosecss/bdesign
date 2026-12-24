"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { usePrefersReducedMotion } from "../../lib/chat-shared";

function useMotionMilliseconds(name: string, fallback: number, ref: { current: Element | null }) {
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

function Caret() {
  return (
    <span
      data-chat-caret=""
      aria-hidden="true"
      className="ml-1 inline-block h-4 w-2 bg-content-primary align-text-bottom motion-safe:animate-chat-caret motion-reduce:animate-none"
    />
  );
}

export type ChatStreamingSegment = {
  /** Stable segment key. */
  id: string;
  /** Visible segment content. */
  content: ReactNode;
  /** Marks a segment that just committed a markdown token. */
  emphasis?: boolean;
};

export type ChatStreamingTextProps = {
  /** Presentation mode: fade, caret, typewriter or markdown. */
  variant: "fade" | "caret" | "typewriter" | "markdown";
  /** Fade: committed blocks, oldest first. */
  blocks?: string[];
  /** Caret and typewriter: the text to reveal. */
  text?: string;
  /** Caret: whether text is still arriving. */
  streaming?: boolean;
  /** Typewriter: characters visible on mount. */
  initialCharacters?: number;
  /** Typewriter: pause the cadence without losing the revealed text. */
  playing?: boolean;
  /** Typewriter: fires once when the whole text is visible. */
  onComplete?: () => void;
  /** Markdown: committed segments, in order. */
  segments?: ChatStreamingSegment[];
  /** Extra classes merged onto the rendered text root. */
  className?: string;
};

const STREAMING_VARIANT_CLASSES: Record<ChatStreamingTextProps["variant"], string> = {
  fade: "",
  caret: "",
  typewriter: "",
  markdown: "",
};

/**
 * The four streaming presentations. New fade blocks resolve with the
 * `stream-in` token; the caret blinks with `caret-blink`; the typewriter reads
 * its cadence from `typewriter`; committed markdown flashes once.
 */
export function ChatStreamingText({
  variant,
  blocks = [],
  text = "",
  streaming = false,
  initialCharacters = 0,
  playing = true,
  onComplete,
  segments = [],
  className,
}: ChatStreamingTextProps) {
  const reducedMotion = usePrefersReducedMotion();
  const nodeRef = useRef<HTMLParagraphElement>(null);
  const cadence = useMotionMilliseconds("typewriter", 45, nodeRef);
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
