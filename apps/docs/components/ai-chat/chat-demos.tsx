"use client";

import { Button } from "@bdesign-react/Button";
import { Card } from "@bdesign-react/Card";
import { Confirmation } from "@bdesign-react/Confirmation";
import { ArtifactPanel, type ArtifactPanelHandle } from "@bdesign-react/ArtifactPanel";
import { IconButton } from "@bdesign-react/IconButton";
import { InlineCitation } from "@bdesign-react/InlineCitation";
import { PromptInput, type PromptInputQueuedItem } from "@bdesign-react/PromptInput";
import { Bubble } from "@bdesign-react/Bubble";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { MessageRail, type MessageRailItem } from "@bdesign-react/MessageRail";
import { StatusIndicator } from "@bdesign-react/StatusIndicator";
import { StreamingText } from "@bdesign-react/StreamingText";
import { ModelSelector } from "@bdesign-react/ModelSelector";
import { Plan } from "@bdesign-react/Plan";
import { Reasoning } from "@bdesign-react/Reasoning";
import { Sources } from "@bdesign-react/Sources";
import { Terminal } from "@bdesign-react/Terminal";
import { ToolCall } from "@bdesign-react/ToolCall";
import { ToolTimeline } from "@bdesign-react/ToolTimeline";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@bdesign-react/Tooltip";
import { Trace } from "@bdesign-react/Trace";
import { WorkLog } from "@bdesign-react/WorkLog";
import { Chip } from "@bdesign-react/Chip";
import { Progress } from "@bdesign-react/Progress";
import { Skeleton } from "@bdesign-react/Skeleton";
import { Text } from "@bdesign-react/Text";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { jumpToRailTarget, resolveRailActiveIndex, transcriptTopInset } from "@/lib/rail-scroll";
import { usePlayback } from "./playback";

/*
 * Demo stages for the AI chat vocabulary cards on component docs pages. The
 * page owns the titles and prose and passes `playing`; each demo owns its loop,
 * static paused state, replay control and optional segmented mode control. Every
 * visible control is a published bdesign component; the stage only lays them out.
 */

export type ChatDemoProps = { playing: boolean };

/* -------------------------------------------------------------------------- */
/* Shared helpers                                                              */
/* -------------------------------------------------------------------------- */

function useReplayKey() {
  const [replayKey, setReplayKey] = useState(0);
  const replay = useCallback(() => setReplayKey((key) => key + 1), []);
  return { replayKey, replay };
}

function Frame({
  term,
  playing,
  onReplay,
  children,
  wide = false,
  align = "center",
  segments,
}: {
  term: string;
  playing: boolean;
  onReplay: () => void;
  children: ReactNode;
  wide?: boolean;
  align?: "center" | "start";
  segments?: ReactNode;
}) {
  return (
    <div
      data-playing={playing ? "true" : "false"}
      className={cn(
        "relative flex w-full flex-col justify-center gap-3 rounded-lg border border-border-default bg-surface-muted p-4 pb-14",
        wide ? "min-h-56" : "min-h-44",
      )}
    >
      <div
        className={cn(
          "flex w-full min-w-0",
          align === "start" ? "justify-start" : "justify-center",
        )}
      >
        {children}
      </div>
      <div className="absolute inset-x-2 bottom-2 flex flex-wrap items-end justify-between gap-2">
        <div>{segments}</div>
        <Button
          type="button"
          variant="outlined"
          size="sm"
          className="ml-auto"
          aria-label={`Replay ${term}`}
          onClick={onReplay}
          disabled={!playing}
        >
          <span aria-hidden="true">↻</span> Replay
        </Button>
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1">
      {options.map((option) => (
        <Chip
          key={option.value}
          selected={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Chip>
      ))}
    </div>
  );
}

function useStreamingText({
  playing,
  replayKey,
  text,
  seedRef,
  intervalMs,
  hideDelayMs,
  restartDelayMs,
}: {
  playing: boolean;
  replayKey: number;
  text: string;
  seedRef: { current: number };
  intervalMs: number;
  hideDelayMs: number;
  restartDelayMs: number;
}) {
  const [count, setCount] = useState(() => seedRef.current);
  const [showCaret, setShowCaret] = useState(true);
  const countRef = useRef(seedRef.current);
  const replayRef = useRef(replayKey);

  useEffect(() => {
    if (!playing) return;

    const isReplay = replayRef.current !== replayKey;
    replayRef.current = replayKey;
    let index = isReplay ? seedRef.current : countRef.current;
    let interval: ReturnType<typeof setInterval> | undefined;
    let timeouts: Array<ReturnType<typeof setTimeout>> = [];
    let cancelled = false;

    countRef.current = index;
    setCount(index);
    setShowCaret(true);

    const start = () => {
      if (cancelled) return;
      setShowCaret(true);
      interval = setInterval(() => {
        index += 1;
        countRef.current = Math.min(index, text.length);
        setCount(countRef.current);

        if (index >= text.length) {
          if (interval) {
            clearInterval(interval);
            interval = undefined;
          }
          timeouts.push(
            setTimeout(() => {
              if (!cancelled) setShowCaret(false);
            }, hideDelayMs),
          );
          timeouts.push(
            setTimeout(() => {
              if (cancelled) return;
              index = 0;
              countRef.current = 0;
              setCount(0);
              start();
            }, restartDelayMs),
          );
        }
      }, intervalMs);
    };

    start();

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
      timeouts.forEach(clearTimeout);
      timeouts = [];
    };
  }, [playing, replayKey, text, intervalMs, hideDelayMs, restartDelayMs, seedRef]);

  return { count, showCaret };
}

function ToolIcon({ name }: { name: "search" | "video" | "pen" | "doc" }) {
  if (name === "search") {
    return (
      <svg
        viewBox="0 0 12 12"
        width="12"
        height="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        aria-hidden="true"
      >
        <circle cx="5.2" cy="5.2" r="3.1" />
        <path d="m7.5 7.5 2.6 2.6" />
      </svg>
    );
  }

  if (name === "video") {
    return (
      <svg
        viewBox="0 0 12 12"
        width="12"
        height="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        aria-hidden="true"
      >
        <rect x="1.2" y="3" width="6.6" height="6" rx="1.4" />
        <path d="M7.8 5.4 10.8 3.8v4.4L7.8 6.6" />
      </svg>
    );
  }

  if (name === "pen") {
    return (
      <svg
        viewBox="0 0 12 12"
        width="12"
        height="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        aria-hidden="true"
      >
        <path d="M2 10l.8-2.8L8 2l2 2-5.2 5.2L2 10Z" />
        <path d="m6.8 3.2 2 2" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 12 12"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <path d="M3 1.5h4.2L9.5 4v6.5H3z" />
      <path d="M7.2 1.5V4h2.3" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. Streaming blur-in                                                        */
/* -------------------------------------------------------------------------- */

const BLUR_TEXT =
  "Based on your marketing meeting, I noticed that battery life is a major focus for the SEO team. Prompt volumes exceed 5,000 a week, so it is a good one to focus on.";
const BLUR_WORDS = BLUR_TEXT.split(" ");
const BLUR_SEED_WORDS = 5;
const BLUR_LOOP_DELAY_MS = 1800;

/** Deterministic irregular schedule: 2–4 word chunks, 160–240ms apart. */
const BLUR_CHUNKS = [
  { words: 3, delay: 200 },
  { words: 2, delay: 160 },
  { words: 4, delay: 240 },
  { words: 3, delay: 180 },
  { words: 2, delay: 220 },
  { words: 3, delay: 160 },
  { words: 4, delay: 240 },
  { words: 2, delay: 200 },
  { words: 3, delay: 180 },
  { words: 2, delay: 230 },
  { words: 4, delay: 240 },
  { words: 3, delay: 170 },
] as const;

function StreamingBlurIn({ playing }: ChatDemoProps) {
  const [mode, setMode] = useState<"blur" | "instant">("blur");
  const [visible, setVisible] = useState(BLUR_SEED_WORDS);
  const visibleRef = useRef(BLUR_SEED_WORDS);
  const stepRef = useRef(0);
  const { replayKey, replay } = useReplayKey();
  const { reducedMotion } = usePlayback();

  useEffect(() => {
    if (!playing || reducedMotion) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const schedule = () => {
      if (cancelled) return;

      if (visibleRef.current >= BLUR_WORDS.length) {
        timer = setTimeout(() => {
          if (cancelled) return;
          visibleRef.current = 0;
          stepRef.current = 0;
          setVisible(0);
          schedule();
        }, BLUR_LOOP_DELAY_MS);
        return;
      }

      const step = stepRef.current;
      const chunk = BLUR_CHUNKS[step % BLUR_CHUNKS.length] ?? BLUR_CHUNKS[0];
      stepRef.current = step + 1;

      timer = setTimeout(
        () => {
          if (cancelled) return;
          visibleRef.current = Math.min(visibleRef.current + chunk.words, BLUR_WORDS.length);
          setVisible(visibleRef.current);
          schedule();
        },
        step === 0 ? 0 : chunk.delay,
      );
    };

    schedule();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey, reducedMotion]);

  const restart = (nextMode: "blur" | "instant" = mode) => {
    setMode(nextMode);
    if (playing) {
      visibleRef.current = 0;
      stepRef.current = 0;
      setVisible(0);
    }
    replay();
  };

  const shownText = reducedMotion
    ? BLUR_TEXT
    : BLUR_WORDS.slice(0, Math.min(visible, BLUR_WORDS.length)).join(" ");
  const streaming = playing && !reducedMotion;

  return (
    <Frame
      term="streaming blur-in"
      playing={playing}
      onReplay={() => restart()}
      align="start"
      segments={
        <Segmented
          label="Streaming mode"
          value={mode}
          options={[
            { value: "blur", label: "Blur-in" },
            { value: "instant", label: "Instant" },
          ]}
          onChange={restart}
        />
      }
    >
      {mode === "blur" ? (
        <StreamingText
          key={`blur-${replayKey}`}
          variant="blur-in"
          text={shownText}
          streaming={streaming}
          className="w-full max-w-md"
        />
      ) : (
        <p className="w-full max-w-md text-body-md text-content-primary">{shownText}</p>
      )}
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Streaming caret                                                          */
/* -------------------------------------------------------------------------- */

const CARET_TEXT =
  "I can see YouTube is surging as a cited domain for this topic. I pulled the top 25 videos and turned them into blog drafts.";

function StreamingCaret({ playing }: ChatDemoProps) {
  const seedRef = useRef(28);
  const { replayKey, replay } = useReplayKey();
  const { count, showCaret } = useStreamingText({
    playing,
    replayKey,
    text: CARET_TEXT,
    seedRef,
    intervalMs: 34,
    hideDelayMs: 1000,
    restartDelayMs: 2600,
  });

  const handleReplay = () => {
    seedRef.current = 0;
    replay();
  };

  return (
    <Frame term="streaming caret" playing={playing} onReplay={handleReplay} align="start">
      <StreamingText
        variant="caret"
        text={CARET_TEXT.slice(0, count)}
        streaming={showCaret}
        className="w-full max-w-md"
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Typewriter                                                               */
/* -------------------------------------------------------------------------- */

const TYPE_TEXT = "I can help with that. Let me pull the numbers.";

function Typewriter({ playing }: ChatDemoProps) {
  const { replayKey, replay } = useReplayKey();
  const { reducedMotion } = usePlayback();
  const [runKey, setRunKey] = useState(0);
  const [seed, setSeed] = useState(12);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!playing || !done || reducedMotion) return;
    const timer = setTimeout(() => {
      setSeed(0);
      setDone(false);
      setRunKey((key) => key + 1);
    }, 2200);
    return () => clearTimeout(timer);
  }, [playing, done, reducedMotion]);

  const handleReplay = () => {
    setSeed(0);
    setDone(false);
    replay();
  };

  return (
    <Frame term="typewriter" playing={playing} onReplay={handleReplay} align="start">
      <StreamingText
        key={`${runKey}-${replayKey}`}
        variant="typewriter"
        text={TYPE_TEXT}
        initialCharacters={seed}
        playing={playing}
        onComplete={() => setDone(true)}
        className="w-full max-w-md"
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Progressive markdown                                                     */
/* -------------------------------------------------------------------------- */

const MD_SEGMENTS = [
  { id: "lead", content: "The strongest angle is " },
  { id: "commit", content: "battery life", emphasis: true },
  {
    id: "tail",
    content: " — it drives 40% of buyer questions and appears in 12 of the top 20 cited pages.",
  },
];

function ProgressiveMarkdown({ playing }: ChatDemoProps) {
  const [chunks, setChunks] = useState(2);
  const seedRef = useRef(2);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    let index = seedRef.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setChunks(index);

    const step = () => {
      if (cancelled) return;
      if (index >= 3) {
        timer = setTimeout(() => {
          index = 0;
          setChunks(0);
          step();
        }, 2600);
        return;
      }

      index += 1;
      setChunks(index);
      timer = setTimeout(step, 850);
    };

    timer = setTimeout(step, 0);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey]);

  const handleReplay = () => {
    seedRef.current = 0;
    replay();
  };

  return (
    <Frame term="progressive markdown" playing={playing} onReplay={handleReplay} align="start">
      <StreamingText
        key={replayKey}
        variant="markdown"
        segments={MD_SEGMENTS.slice(0, chunks)}
        className="w-full max-w-md"
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Shimmer label                                                            */
/* -------------------------------------------------------------------------- */

function ShimmerLabel({ playing }: ChatDemoProps) {
  const { replayKey, replay } = useReplayKey();

  return (
    <Frame term="shimmer label" playing={playing} onReplay={replay}>
      <StatusIndicator
        key={replayKey}
        variant="shimmer"
        label="Thinking about your request…"
        state="thinking"
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Typing dots                                                              */
/* -------------------------------------------------------------------------- */

function TypingDots({ playing }: ChatDemoProps) {
  const { replayKey, replay } = useReplayKey();

  return (
    <Frame term="typing dots" playing={playing} onReplay={replay}>
      <StatusIndicator
        key={replayKey}
        variant="dots"
        label="Assistant is thinking"
        state="thinking"
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. Status ticker                                                            */
/* -------------------------------------------------------------------------- */

function StatusTicker({ playing }: ChatDemoProps) {
  const [seconds, setSeconds] = useState(1);
  const [done, setDone] = useState(false);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    let n = 1;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setSeconds(1);
    setDone(false);

    const tick = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        n += 1;

        if (n < 4) {
          setSeconds(n);
          tick();
          return;
        }

        setSeconds(4);
        setDone(true);
        timer = setTimeout(() => {
          if (cancelled) return;
          n = 1;
          setSeconds(1);
          setDone(false);
          tick();
        }, 2400);
      }, 900);
    };

    tick();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey]);

  return (
    <Frame term="status ticker" playing={playing} onReplay={replay}>
      <StatusIndicator
        variant="ticker"
        state={done ? "done" : "working"}
        label={done ? "Worked for 4s" : `Working ${seconds}s`}
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. Phase label                                                              */
/* -------------------------------------------------------------------------- */

const PHASES = ["Searching the web", "Reading 3 sources", "Drafting the answer"] as const;

function PhaseLabel({ playing }: ChatDemoProps) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    setPhaseIndex(0);
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % PHASES.length;
      setPhaseIndex(index);
    }, 1900);

    return () => clearInterval(interval);
  }, [playing, replayKey]);

  const phase = PHASES[phaseIndex] ?? "Searching the web";

  return (
    <Frame term="phase label" playing={playing} onReplay={replay}>
      <StatusIndicator variant="phase" label={phase} state="thinking" />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 9. Tool-call timeline                                                       */
/* -------------------------------------------------------------------------- */

const TOOLS = [
  { icon: "search", label: "Brainstorm capabilities" },
  { icon: "video", label: "Scrubbing YouTube videos" },
  { icon: "pen", label: "Writing capabilities" },
  { icon: "doc", label: "Crafting content and blogs" },
] as const;

function ToolTimelineDemo({ playing }: ChatDemoProps) {
  const [rowCount, setRowCount] = useState(1);
  const [allDone, setAllDone] = useState(false);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    let count = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setRowCount(0);
    setAllDone(false);

    const revealNext = () => {
      if (cancelled) return;

      if (count >= TOOLS.length) {
        timer = setTimeout(() => {
          if (cancelled) return;
          setAllDone(true);
          timer = setTimeout(() => {
            if (cancelled) return;
            count = 0;
            setAllDone(false);
            setRowCount(0);
            revealNext();
          }, 3600);
        }, 700);
        return;
      }

      count += 1;
      setRowCount(count);
      timer = setTimeout(revealNext, 950);
    };

    revealNext();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey]);

  const head = allDone
    ? "Executed 4 tools"
    : `Running ${rowCount} tool${rowCount === 1 ? "" : "s"}`;

  const items = TOOLS.slice(0, rowCount).map((tool, index) => ({
    id: tool.label,
    title: tool.label,
    status: (allDone || index < rowCount - 1 ? "done" : "running") as "done" | "running",
    icon: <ToolIcon name={tool.icon} />,
  }));

  return (
    <Frame term="tool-call timeline" playing={playing} onReplay={replay}>
      <ToolTimeline label="Tool activity" heading={head} items={items} className="max-w-sm" />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 10. Crossfade swap                                                          */
/* -------------------------------------------------------------------------- */

const CROSSFADE_RUNNING = [
  { id: "scrub", title: "Scrubbing YouTube videos", status: "running" as const },
  { id: "write", title: "Writing capabilities", status: "done" as const },
];

const CROSSFADE_DONE = [
  { id: "scrub", title: "Scrubbing YouTube videos", status: "done" as const },
  { id: "write", title: "Writing capabilities", status: "done" as const },
];

function CrossfadeSwap({ playing }: ChatDemoProps) {
  const [mode, setMode] = useState<"fade" | "cut">("fade");
  const [showDone, setShowDone] = useState(false);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setShowDone(false);

    const run = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setShowDone(true);
        timer = setTimeout(() => {
          if (cancelled) return;
          setShowDone(false);
          run();
        }, 3200);
      }, 2400);
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey, mode]);

  return (
    <Frame
      term="crossfade swap"
      playing={playing}
      onReplay={replay}
      segments={
        <Segmented
          label="Swap transition"
          value={mode}
          options={[
            { value: "fade", label: "Crossfade" },
            { value: "cut", label: "Cut" },
          ]}
          onChange={setMode}
        />
      }
    >
      <div className="relative h-40 w-full max-w-sm">
        <div
          aria-hidden={showDone}
          inert={showDone}
          className={cn(
            "absolute inset-0 flex flex-col justify-center gap-2",
            "transition-[opacity,translate] duration-[var(--motion-swap-out-duration)] ease-[var(--motion-swap-out-timing-function)] motion-reduce:transition-none",
            mode === "cut" && "transition-none",
            showDone ? "-translate-y-1 opacity-0" : "translate-y-0 opacity-100",
          )}
        >
          <ToolTimeline label="Running tools" heading="Running 2 tools" items={CROSSFADE_RUNNING} />
        </div>
        <div
          aria-hidden={!showDone}
          inert={!showDone}
          className={cn(
            "absolute inset-0 flex flex-col justify-center gap-2",
            "transition-[opacity,translate] duration-[var(--motion-swap-in-duration)] ease-[var(--motion-swap-in-timing-function)] motion-reduce:transition-none",
            mode === "cut" && "transition-none",
            showDone ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
          )}
        >
          <ToolTimeline label="Executed tools" heading="Executed 2 tools" items={CROSSFADE_DONE} />
          <Card className="flex items-center gap-2 p-2">
            <span className="text-warning-base" aria-hidden="true">
              <ToolIcon name="doc" />
            </span>
            <span className="min-w-0 flex-1">
              <Text as="strong" size="caption" className="block text-content-primary">
                25 New Blogs for Citations
              </Text>
              <Text as="span" size="caption" tone="secondary" className="block">
                Wrenfield blogs
              </Text>
            </span>
          </Card>
        </div>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 11. Tool-call card                                                          */
/* -------------------------------------------------------------------------- */

function ToolCallCard({ playing }: ChatDemoProps) {
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing || touched) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setOpen(false);

    const run = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setOpen(true);
        timer = setTimeout(() => {
          if (cancelled) return;
          setOpen(false);
          timer = setTimeout(run, 1100);
        }, 2300);
      }, 1200);
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey, touched]);

  const handleReplay = () => {
    setTouched(false);
    setOpen(false);
    replay();
  };

  return (
    <Frame term="tool-call card" playing={playing} onReplay={handleReplay}>
      <ToolCall
        title="Searched the web"
        status="done"
        meta="12 results"
        open={open}
        onOpenChange={(next) => {
          setTouched(true);
          setOpen(next);
        }}
        className="max-w-sm"
        icon={<ToolIcon name="search" />}
      >
        <ul className="flex flex-col gap-2">
          <li className="flex gap-2 border-b border-border-default pb-2">
            <b className="text-label-md text-content-primary">wrenfield.com</b>
            <span className="min-w-0 flex-1">Battery life guide</span>
            <span className="text-content-tertiary">1</span>
          </li>
          <li className="flex gap-2 border-b border-border-default pb-2">
            <b className="text-label-md text-content-primary">ebike-review.com</b>
            <span className="min-w-0 flex-1">Range in cold weather</span>
            <span className="text-content-tertiary">2</span>
          </li>
          <li className="flex gap-2">
            <b className="text-label-md text-content-primary">reddit.com</b>
            <span className="min-w-0 flex-1">r/ebikes battery thread</span>
            <span className="text-content-tertiary">3</span>
          </li>
        </ul>
      </ToolCall>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 12. Approval card                                                           */
/* -------------------------------------------------------------------------- */

function ApprovalCard({ playing }: ChatDemoProps) {
  const [result, setResult] = useState<"idle" | "approved" | "denied">("idle");
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    const timer = setTimeout(() => {
      setResult((value) => (value === "idle" ? "approved" : "idle"));
    }, 2600);

    return () => clearTimeout(timer);
  }, [playing, replayKey, result]);

  const handleReplay = () => {
    setResult("idle");
    replay();
  };

  return (
    <Frame term="approval card" playing={playing} onReplay={handleReplay}>
      <Confirmation
        key={replayKey}
        title="Publish 3 drafts to Wrenfield?"
        description="This makes them public on your blog and newsletter."
        result={result}
        allowLabel="Allow"
        denyLabel="Deny"
        approvedText="Approved — drafts are live"
        deniedText="Denied — nothing was published"
        onAllow={() => setResult("approved")}
        onDeny={() => setResult("denied")}
        className="max-w-sm"
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 13. Skeleton + shimmer                                                      */
/* -------------------------------------------------------------------------- */

function SkeletonShimmer({ playing }: ChatDemoProps) {
  const [showReal, setShowReal] = useState(false);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setShowReal(false);

    const run = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setShowReal(true);
        timer = setTimeout(() => {
          if (cancelled) return;
          setShowReal(false);
          run();
        }, 3000);
      }, 2200);
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey]);

  return (
    <Frame term="skeleton shimmer" playing={playing} onReplay={replay}>
      <div className="flex w-full max-w-sm flex-col gap-3">
        <Text as="p" role="status" size="body-sm" tone="secondary">
          {showReal ? "Drafts ready" : "Loading drafts"}
        </Text>
        <div className="relative h-28 w-full">
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-0 flex flex-col justify-center gap-3",
              "transition-opacity duration-[var(--motion-swap-out-duration)] ease-[var(--motion-swap-out-timing-function)] motion-reduce:transition-none",
              showReal ? "opacity-0" : "opacity-100",
            )}
          >
            <Skeleton variant="text" className="w-11/12" />
            <Skeleton variant="text" className="w-9/12" />
            <Skeleton variant="text" className="w-10/12" />
            <Skeleton variant="text" className="w-2/5" />
          </div>
          <div
            aria-hidden={!showReal}
            className={cn(
              "absolute inset-0 flex flex-col justify-center",
              "transition-opacity duration-[var(--motion-swap-in-duration)] ease-[var(--motion-swap-in-timing-function)] motion-reduce:transition-none",
              showReal ? "opacity-100" : "opacity-0",
            )}
          >
            <Text as="p" size="body-md">
              Battery life is the strongest angle for Wrenfield right now. Three drafts are ready
              for review.
            </Text>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 14. Determinate progress                                                    */
/* -------------------------------------------------------------------------- */

function DeterminateProgress({ playing }: ChatDemoProps) {
  const [pct, setPct] = useState(24);
  const seedRef = useRef(24);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    let value = seedRef.current;
    seedRef.current = 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setPct(value);

    const start = () => {
      if (cancelled) return;
      interval = setInterval(() => {
        value += 2.5;

        if (value >= 100) {
          value = 100;
          setPct(100);
          if (interval) {
            clearInterval(interval);
            interval = undefined;
          }
          timer = setTimeout(() => {
            if (cancelled) return;
            value = 0;
            setPct(0);
            start();
          }, 1800);
          return;
        }

        setPct(value);
      }, 50);
    };

    start();

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey]);

  const handleReplay = () => {
    seedRef.current = 0;
    replay();
  };

  return (
    <Frame term="determinate progress" playing={playing} onReplay={handleReplay}>
      <Progress
        value={Math.round(pct)}
        label="Indexing 25 sources"
        variant="ring"
        className="max-w-xs"
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 15. Citation chip                                                           */
/* -------------------------------------------------------------------------- */

function CitationChip({ playing }: ChatDemoProps) {
  const [show, setShow] = useState(false);
  const [interaction, setInteraction] = useState<"idle" | "hover">("idle");
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing || interaction !== "idle") return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setShow(false);

    const run = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setShow(true);
        timer = setTimeout(() => {
          if (cancelled) return;
          setShow(false);
          timer = setTimeout(run, 1200);
        }, 2000);
      }, 1200);
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey, interaction]);

  const handleReplay = () => {
    setInteraction("idle");
    setShow(false);
    replay();
  };

  return (
    <Frame term="citation chip" playing={playing} onReplay={handleReplay} align="start">
      <p className="w-full max-w-md text-body-md text-content-primary">
        Battery life{" "}
        <InlineCitation
          label="Source 1: wrenfield.com"
          domain="wrenfield.com"
          title="E-bike battery life and health: the 2026 buyer guide"
          open={show}
          onOpenChange={(next) => {
            setInteraction("hover");
            setShow(next);
          }}
        >
          1
        </InlineCitation>{" "}
        is the strongest angle for Wrenfield.
      </p>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 16. Message actions                                                         */
/* -------------------------------------------------------------------------- */

function ActionIcon({ kind }: { kind: "copy" | "retry" | "good" | "bad" }) {
  const paths: Record<typeof kind, ReactNode> = {
    copy: (
      <>
        <rect x="5.5" y="5.5" width="7" height="8" rx="1.5" strokeWidth="1.25" />
        <path
          d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </>
    ),
    retry: (
      <>
        <path d="M13 8a5 5 0 1 1-1.5-3.5" />
        <path d="M13 2.5V5h-2.5" />
      </>
    ),
    good: (
      <path d="M5.5 7v6H3V7h2.5ZM5.5 7l2.4-4.4a1.2 1.2 0 0 1 2.2.9L9.6 6h3a1.2 1.2 0 0 1 1.17 1.5l-.9 4A1.2 1.2 0 0 1 11.7 13H5.5" />
    ),
    bad: (
      <path d="M10.5 9V3h2.5v6h-2.5ZM10.5 9l-2.4 4.4a1.2 1.2 0 0 1-2.2-.9L6.4 10h-3a1.2 1.2 0 0 1-1.17-1.5l.9-4A1.2 1.2 0 0 1 4.3 3h6.2" />
    ),
  };
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      {paths[kind]}
    </svg>
  );
}

function MessageAction({
  label,
  kind,
}: {
  label: string;
  kind: "copy" | "retry" | "good" | "bad";
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <IconButton
            label={label}
            variant="ghost"
            size="sm"
            className="size-7 pointer-coarse:size-11"
          />
        }
      >
        <ActionIcon kind={kind} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function MessageActions({ playing }: ChatDemoProps) {
  const [show, setShow] = useState(false);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setShow(false);

    const run = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setShow(true);
        timer = setTimeout(() => {
          if (cancelled) return;
          setShow(false);
          timer = setTimeout(run, 1100);
        }, 2000);
      }, 1100);
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey]);

  const handleReplay = () => {
    setShow(false);
    replay();
  };

  return (
    <Frame term="message actions" playing={playing} onReplay={handleReplay}>
      <Message
        from="assistant"
        actionsOpen={show}
        onActionsOpenChange={setShow}
        label="Assistant message with actions"
        className="w-full max-w-sm"
        actions={
          <TooltipProvider>
            <div className="-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0">
              <MessageAction label="Copy" kind="copy" />
              <MessageAction label="Retry" kind="retry" />
              <MessageAction label="Good" kind="good" />
              <MessageAction label="Bad" kind="bad" />
            </div>
          </TooltipProvider>
        }
      >
        Battery life is the strongest angle. I drafted three ads around it.
      </Message>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 17. Message minimap                                                         */
/* -------------------------------------------------------------------------- */

const MINIMAP_ITEMS: MessageRailItem[] = [
  {
    id: "research",
    user: "Can you map the battery research for Wrenfield?",
    assistant: "I pulled the top 25 cited videos and grouped them by search intent.",
  },
  {
    id: "angle",
    user: "Which angle is strongest?",
    assistant:
      "Battery life in cold weather. It drives roughly 40% of buyer questions and every source agrees on the mechanism.",
  },
  {
    id: "drafts",
    user: "Turn that into three post ideas.",
    assistant:
      "1. Do e-bike batteries lose range in cold weather? 2. How long should a charge really last? 3. Five habits that quietly drain your battery.",
  },
  {
    id: "intent",
    user: "Are these informational or commercial?",
    assistant:
      "Mostly informational. Commercial queries are a smaller but warmer segment, so the cold-weather piece is the best entry point.",
  },
  {
    id: "next",
    user: "Start with the cold-weather outline.",
    assistant: "I drafted the outline with the mechanism, the data, and a short buying checklist.",
  },
];

function MessageMinimap({ playing }: ChatDemoProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const jumpToMessage = (index: number) => {
    const root = listRef.current;
    const region = root?.querySelector<HTMLElement>('[role="region"]');
    const column = root?.querySelector<HTMLElement>("[data-transcript-column]");
    const target = root?.querySelector<HTMLElement>(`[data-minimap-message="${index}"]`);
    if (!region || !column || !target) return;
    jumpToRailTarget(region, target, transcriptTopInset(region, column), "auto");
  };

  useEffect(() => {
    const root = listRef.current;
    const region = root?.querySelector<HTMLElement>('[role="region"]');
    const column = root?.querySelector<HTMLElement>("[data-transcript-column]");
    if (!root || !region || !column) return;
    const anchors = Array.from(root.querySelectorAll<HTMLElement>("[data-minimap-message]"));
    if (anchors.length === 0) return;
    const update = () => {
      const inset = transcriptTopInset(region, column);
      const remaining = region.scrollHeight - region.scrollTop - region.clientHeight;
      const regionTop = region.getBoundingClientRect().top;
      const anchorTops = anchors.map((anchor) => anchor.getBoundingClientRect().top);
      setActiveIndex(resolveRailActiveIndex(anchorTops, regionTop, remaining, inset));
    };
    region.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(region);
    update();
    return () => {
      region.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, []);

  const handleReplay = () => {
    setActiveIndex(0);
    setPreviewIndex(null);
  };

  return (
    <Frame term="message minimap" playing={playing} onReplay={handleReplay} wide>
      <div className="flex w-full max-w-md flex-col gap-2">
        <div className="relative h-72 w-full rounded-lg border border-border-default bg-surface-default">
          <MessageScroller
            ref={listRef}
            label="Minimap demo conversation"
            className="h-full rounded-lg"
          >
            <div
              data-transcript-column=""
              className="ps-2 pe-2 pointer-fine:ps-12 pointer-fine:sm:pe-12"
            >
              {MINIMAP_ITEMS.map((item, index) => (
                <div key={item.id} className="flex flex-col gap-3">
                  <Message from="user" data-minimap-message={index}>
                    <Bubble>{item.user}</Bubble>
                  </Message>
                  {item.assistant ? <Message from="assistant">{item.assistant}</Message> : null}
                </div>
              ))}
            </div>
          </MessageScroller>
          <MessageRail
            label="Conversation message minimap"
            items={MINIMAP_ITEMS}
            activeIndex={activeIndex}
            previewIndex={previewIndex}
            onPreviewIndexChange={setPreviewIndex}
            onJump={(item, index) => {
              setActiveIndex(MINIMAP_ITEMS.indexOf(item));
              jumpToMessage(index);
            }}
          />
        </div>
        <Text size="body-sm" tone="secondary">
          Hover a tick, or Tab to the rail and use ↑ ↓ · Home End · Enter · Escape.
        </Text>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 18. Composer states                                                         */
/* -------------------------------------------------------------------------- */

function ComposerStates({ playing }: ChatDemoProps) {
  const [value, setValue] = useState("");
  const [hasChip, setHasChip] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [touched, setTouched] = useState(false);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing || touched) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setHasChip(false);
    setGenerating(false);

    const run = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setHasChip(true);
        timer = setTimeout(() => {
          if (cancelled) return;
          setGenerating(true);
          timer = setTimeout(() => {
            if (cancelled) return;
            setHasChip(false);
            setGenerating(false);
            run();
          }, 2600);
        }, 1300);
      }, 900);
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey, touched]);

  const handleReplay = () => {
    setTouched(false);
    setHasChip(false);
    setGenerating(false);
    setValue("");
    replay();
  };

  return (
    <Frame term="composer states" playing={playing} onReplay={handleReplay}>
      <PromptInput
        label="Message"
        value={value}
        onValueChange={setValue}
        onSubmit={() => {
          setTouched(true);
          setValue("");
          setGenerating(true);
        }}
        onStop={() => {
          setTouched(true);
          setGenerating(false);
        }}
        state={generating ? "generating" : "idle"}
        attachments={hasChip ? [{ id: "brief", label: "brief.pdf" }] : []}
        onRemoveAttachment={() => {
          setTouched(true);
          setHasChip(false);
        }}
        className="w-full max-w-sm"
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 19. Error + retry                                                           */
/* -------------------------------------------------------------------------- */

function ErrorRetry({ playing }: ChatDemoProps) {
  const [failed, setFailed] = useState(false);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setFailed(false);

    const run = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setFailed(true);
        timer = setTimeout(() => {
          if (cancelled) return;
          setFailed(false);
          timer = setTimeout(run, 2000);
        }, 1800);
      }, 1400);
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey]);

  const retry = () => {
    setFailed(false);
    replay();
  };

  return (
    <Frame term="error retry" playing={playing} onReplay={retry}>
      <Message
        from="assistant"
        state={failed ? "error" : "complete"}
        onRetry={retry}
        label="Assistant message with a failure"
        className="w-full max-w-sm"
      >
        Battery life is the strongest angle. I drafted three ads —
      </Message>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 20. Push drawer                                                             */
/* -------------------------------------------------------------------------- */

function PushDrawer({ playing }: ChatDemoProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"push" | "overlay">("push");
  const [touched, setTouched] = useState(false);
  const panelRef = useRef<ArtifactPanelHandle>(null);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing || touched) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    panelRef.current?.requestOpen(false);

    const run = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        panelRef.current?.requestOpen(true);
        timer = setTimeout(() => {
          if (cancelled) return;
          panelRef.current?.requestOpen(false);
          timer = setTimeout(run, 1800);
        }, 2400);
      }, 1400);
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey, touched]);

  const handleReplay = () => {
    setTouched(false);
    panelRef.current?.requestOpen(false);
    replay();
  };

  return (
    <Frame
      term="push drawer"
      playing={playing}
      onReplay={handleReplay}
      wide
      segments={
        <Segmented
          label="Drawer mode"
          value={mode}
          options={[
            { value: "push", label: "Push" },
            { value: "overlay", label: "Overlay" },
          ]}
          onChange={setMode}
        />
      }
    >
      <div className="flex w-full max-w-xl flex-col items-start gap-2">
        <ArtifactPanel
          ref={panelRef}
          open={open}
          onOpenChange={setOpen}
          label="Artifact panel"
          mode={mode}
          className="h-40 w-full"
          panel={
            <div className="flex flex-col gap-2">
              <Text size="label-sm">25 New Blogs</Text>
              <Skeleton variant="text" className="w-11/12" />
              <Skeleton variant="text" className="w-3/4" />
              <Skeleton variant="text" className="w-4/5" />
              <Text size="body-sm" tone="secondary">
                Drafts grouped by search intent.
              </Text>
            </div>
          }
        >
          <div className="flex flex-col gap-2 p-3">
            <Text size="label-sm">Battery life and health</Text>
            <Text size="body-md" tone="secondary">
              Battery life is now the strongest angle for Wrenfield. I drafted 25 blog topics from
              the top cited videos.
            </Text>
          </div>
        </ArtifactPanel>
        <Button
          type="button"
          variant="outlined"
          size="sm"
          aria-expanded={open}
          onClick={() => {
            setTouched(true);
            panelRef.current?.requestOpen(!open, { focus: true });
          }}
        >
          {open ? "Close panel" : "Open artifact"}
        </Button>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 21. Stick to bottom                                                         */
/* -------------------------------------------------------------------------- */

const STICK_LINES = [
  "I pulled the top 25 videos cited for this topic.",
  "Three of them are from the same channel.",
  "Draft 1: Do e-bike batteries lose range in cold weather?",
  "Draft 2: How long should a charge really last?",
  "Draft 3: Five habits that quietly drain your battery.",
  "I grouped them by search intent.",
  "Informational queries dominate the set.",
  "Commercial queries are a smaller but warmer segment.",
  "I can turn the top three into full outlines.",
  "Want me to start with the cold-weather piece?",
] as const;

type StickLine = { id: number; text: string; user: boolean };

function makeInitialStickLines(): StickLine[] {
  return STICK_LINES.slice(0, 5).map((text, index) => ({
    id: index,
    text,
    user: index % 4 === 0,
  }));
}

function StickToBottom({ playing }: ChatDemoProps) {
  const [lines, setLines] = useState<StickLine[]>(makeInitialStickLines);
  const nextIndexRef = useRef(5);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    setLines(makeInitialStickLines());
    nextIndexRef.current = 5;

    const interval = setInterval(() => {
      const index = nextIndexRef.current;
      nextIndexRef.current += 1;
      const text = STICK_LINES[index % STICK_LINES.length] ?? "";

      setLines((previous) => {
        const next = [...previous, { id: index, text, user: index % 4 === 0 }];
        return next.slice(-24);
      });
    }, 900);

    return () => clearInterval(interval);
  }, [playing, replayKey]);

  const handleReplay = () => {
    setLines(makeInitialStickLines());
    nextIndexRef.current = 5;
    replay();
  };

  return (
    <Frame term="stick to bottom" playing={playing} onReplay={handleReplay} wide>
      <div className="flex w-full max-w-xl flex-col items-center gap-2">
        <MessageScroller
          label="Conversation messages"
          stickToBottom
          className="h-40 w-full rounded-lg border border-border-default bg-surface-default"
        >
          {lines.map((line) => (
            <Message key={line.id} from={line.user ? "user" : "assistant"}>
              {line.user ? <Bubble>{line.text}</Bubble> : line.text}
            </Message>
          ))}
        </MessageScroller>
        <Text size="body-sm" tone="secondary">
          Scroll up to break the stick
        </Text>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 22. Trace shell                                                              */
/* -------------------------------------------------------------------------- */

function TraceShell({ playing }: ChatDemoProps) {
  const { replayKey, replay } = useReplayKey();
  return (
    <Frame term="trace shell" playing={playing} onReplay={replay} align="start">
      <div key={replayKey} className="flex w-full max-w-sm flex-col gap-2">
        <Trace title="Read the sync hook" status="done" meta="12 lines" defaultOpen>
          <p>Reuses the existing retry callback.</p>
        </Trace>
        <Trace title="Running the sync tests" status="running" meta="2 suites" />
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 23. Reasoning disclosure                                                     */
/* -------------------------------------------------------------------------- */

function ReasoningDisclosure({ playing }: ChatDemoProps) {
  const { replayKey, replay } = useReplayKey();
  return (
    <Frame term="reasoning disclosure" playing={playing} onReplay={replay} align="start">
      <Reasoning
        key={replayKey}
        title="Thinking through the fix"
        status="thinking"
        defaultOpen
        steps={[
          { id: "hook", text: "The failure banner already receives the error state." },
          { id: "retry", text: "The hook exposes one retry callback." },
        ]}
        className="max-w-sm"
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 24. Plan checklist                                                           */
/* -------------------------------------------------------------------------- */

function PlanChecklist({ playing }: ChatDemoProps) {
  const { replayKey, replay } = useReplayKey();
  return (
    <Frame term="plan checklist" playing={playing} onReplay={replay} align="start">
      <Plan
        key={replayKey}
        label="Plan steps"
        heading="Plan"
        summary="1 of 3 steps done"
        className="max-w-sm"
        items={[
          { id: "read", title: "Read the sync hook", status: "done" },
          { id: "edit", title: "Add a retry button", status: "running" },
          { id: "test", title: "Run the sync tests", status: "queued" },
        ]}
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 25. Terminal stream                                                          */
/* -------------------------------------------------------------------------- */

function TerminalStream({ playing }: ChatDemoProps) {
  const { replayKey, replay } = useReplayKey();
  return (
    <Frame term="terminal stream" playing={playing} onReplay={replay} align="start" wide>
      <Terminal
        key={replayKey}
        label="Test run"
        command="pnpm test src/sync"
        status="running"
        streaming
        output={"RUN  v3.2.4 /app\n✓ retries a failed sync"}
        className="max-w-sm"
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 26. Model + effort trigger                                                   */
/* -------------------------------------------------------------------------- */

const VOCAB_MODELS = [
  { id: "wrenfield-2", label: "Wrenfield 2" },
  { id: "wrenfield-1", label: "Wrenfield 1" },
];

const VOCAB_EFFORTS = [
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
];

function ModelEffortTrigger({ playing }: ChatDemoProps) {
  const [model, setModel] = useState("wrenfield-2");
  const [effort, setEffort] = useState("medium");
  const { replayKey, replay } = useReplayKey();
  const handleReplay = () => {
    setModel("wrenfield-2");
    setEffort("medium");
    replay();
  };
  return (
    <Frame term="model + effort trigger" playing={playing} onReplay={handleReplay}>
      <ModelSelector
        key={replayKey}
        label="Model and effort"
        models={VOCAB_MODELS}
        model={model}
        onModelChange={setModel}
        efforts={VOCAB_EFFORTS}
        effort={effort}
        onEffortChange={setEffort}
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 27. Cited sources                                                            */
/* -------------------------------------------------------------------------- */

const CITED_SOURCE_ITEMS = [
  {
    id: "wrenfield",
    title: "E-bike battery life and health",
    domain: "wrenfield.com",
    href: "https://wrenfield.com/battery-guide",
  },
  {
    id: "review",
    title: "Cold-weather range test",
    domain: "ebike-review.com",
    href: "https://ebike-review.com/cold-weather-range",
  },
];

function CitedSources({ playing }: ChatDemoProps) {
  const [open, setOpen] = useState(true);
  const [touched, setTouched] = useState(false);
  const { replayKey, replay } = useReplayKey();
  const { reducedMotion } = usePlayback();

  useEffect(() => {
    if (!playing || touched || reducedMotion) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setOpen(true);

    const cycle = () => {
      if (cancelled) return;
      setOpen(true);
      timer = setTimeout(() => {
        if (cancelled) return;
        setOpen(false);
        timer = setTimeout(cycle, 2200);
      }, 3000);
    };

    timer = setTimeout(cycle, 0);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey, touched, reducedMotion]);

  const handleReplay = () => {
    setTouched(false);
    setOpen(true);
    replay();
  };

  return (
    <Frame term="cited sources" playing={playing} onReplay={handleReplay} align="start" wide>
      <Sources
        key={replayKey}
        heading="Sources"
        label="Cited sources"
        open={open}
        onOpenChange={(next) => {
          setTouched(true);
          setOpen(next);
        }}
        className="w-full max-w-sm"
        items={CITED_SOURCE_ITEMS}
      />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 28. Queue + steer                                                           */
/* -------------------------------------------------------------------------- */

const QUEUE_SEED_ITEM: PromptInputQueuedItem = {
  id: "queued-intro",
  text: "Tighten the intro to 80 words",
};
const QUEUE_FOLLOW_UP = "Compare the battery claim with the launch brief";

function QueueSteer({ playing }: ChatDemoProps) {
  const [value, setValue] = useState(QUEUE_FOLLOW_UP);
  const [queued, setQueued] = useState<PromptInputQueuedItem[]>([QUEUE_SEED_ITEM]);
  const [generating, setGenerating] = useState(true);
  const [status, setStatus] = useState("Press Enter to queue the next message while generating.");
  const [touched, setTouched] = useState(false);
  const nextIdRef = useRef(2);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing || touched) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const reset = () => {
      nextIdRef.current = 2;
      setGenerating(true);
      setQueued([QUEUE_SEED_ITEM]);
      setValue(QUEUE_FOLLOW_UP);
      setStatus("Press Enter to queue the next message while generating.");
    };

    reset();

    const run = () => {
      // 1. Enter queues the draft while the answer is still generating.
      timer = setTimeout(() => {
        if (cancelled) return;
        const queuedId = `queued-${nextIdRef.current++}`;
        setQueued((current) => [...current, { id: queuedId, text: QUEUE_FOLLOW_UP }]);
        setValue("");
        setStatus(`Queued: ${QUEUE_FOLLOW_UP}`);

        // 2. Steer the earlier item so it goes next.
        timer = setTimeout(() => {
          if (cancelled) return;
          setQueued((current) => current.filter((item) => item.id !== QUEUE_SEED_ITEM.id));
          setStatus(`Steered next: ${QUEUE_SEED_ITEM.text}`);

          // 3. Edit the remaining item back into the draft.
          timer = setTimeout(() => {
            if (cancelled) return;
            setQueued((current) => current.filter((item) => item.id !== queuedId));
            setValue(`${QUEUE_FOLLOW_UP}.`);
            setStatus("Editing a queued message");

            // 4. Queue the edited draft, then remove it.
            timer = setTimeout(() => {
              if (cancelled) return;
              setQueued([{ id: `queued-${nextIdRef.current++}`, text: `${QUEUE_FOLLOW_UP}.` }]);
              setValue("");
              setStatus("Queued the edited message");

              timer = setTimeout(() => {
                if (cancelled) return;
                setQueued([]);
                setStatus("Removed the queued message");

                timer = setTimeout(() => {
                  if (cancelled) return;
                  reset();
                  run();
                }, 2200);
              }, 1400);
            }, 1100);
          }, 1300);
        }, 1300);
      }, 1000);
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey, touched]);

  const addQueued = () => {
    const text = value.trim();
    if (!text) return;
    setQueued((current) => [...current, { id: `queued-${nextIdRef.current++}`, text }]);
    setValue("");
    setStatus(`Queued: ${text}`);
  };

  const handleReplay = () => {
    setTouched(false);
    replay();
  };

  return (
    <Frame term="queue + steer" playing={playing} onReplay={handleReplay} align="start">
      <div className="flex w-full max-w-sm flex-col gap-2">
        <PromptInput
          label="Message"
          placeholder="Queue a follow-up while generating…"
          value={value}
          onValueChange={(next) => {
            setTouched(true);
            setValue(next);
          }}
          onSubmit={() => {
            setTouched(true);
            setGenerating(true);
            setValue("");
            setStatus(`Sent: ${value.trim() || "attachment only"}`);
          }}
          onStop={() => {
            setTouched(true);
            setGenerating(false);
            setStatus("Stopped generating — queued messages stay queued");
          }}
          state={generating ? "generating" : "idle"}
          queued={queued}
          onQueueAdd={() => {
            setTouched(true);
            addQueued();
          }}
          onQueueEdit={(id) => {
            setTouched(true);
            const item = queued.find((entry) => entry.id === id);
            if (!item) return;
            setQueued((current) => current.filter((entry) => entry.id !== id));
            setValue(item.text);
            setStatus("Editing a queued message");
          }}
          onQueueSteer={(id) => {
            setTouched(true);
            const item = queued.find((entry) => entry.id === id);
            if (!item) return;
            setQueued((current) => current.filter((entry) => entry.id !== id));
            setStatus(`Steered next: ${item.text}`);
          }}
          onQueueRemove={(id) => {
            setTouched(true);
            setQueued((current) => current.filter((entry) => entry.id !== id));
            setStatus("Removed a queued message");
          }}
          className="w-full"
        />
        <Text as="p" size="caption" tone="secondary" role="status">
          {status}
        </Text>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 29. WorkLog                                                                  */
/* -------------------------------------------------------------------------- */

function WorkLogDemo({ playing }: ChatDemoProps) {
  const { replayKey, replay } = useReplayKey();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!playing) {
      setDone(true);
      return;
    }
    setDone(false);
    const timer = setTimeout(() => setDone(true), 2000);
    return () => clearTimeout(timer);
  }, [playing, replayKey]);

  const running = playing && !done;
  return (
    <Frame term="work log" playing={playing} onReplay={replay} align="start">
      <WorkLog
        key={replayKey}
        status={running ? "running" : "done"}
        title={running ? "Running sync checks" : "Worked for 2s"}
        meta={running ? undefined : "1 step"}
        announcement={running ? "Work started" : "Work completed"}
        className="w-full max-w-sm"
      >
        <Trace
          title={running ? "Checking the retry hook" : "Checked the retry hook"}
          status={running ? "running" : "done"}
        />
      </WorkLog>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Registry                                                                    */
/* -------------------------------------------------------------------------- */

export const chatDemos: Record<string, ComponentType<ChatDemoProps>> = {
  "streaming-blur-in": StreamingBlurIn,
  "streaming-caret": StreamingCaret,
  typewriter: Typewriter,
  "progressive-markdown": ProgressiveMarkdown,
  "shimmer-label": ShimmerLabel,
  "typing-dots": TypingDots,
  "status-ticker": StatusTicker,
  "phase-label": PhaseLabel,
  "tool-timeline": ToolTimelineDemo,
  "crossfade-swap": CrossfadeSwap,
  "tool-call-card": ToolCallCard,
  "approval-card": ApprovalCard,
  "skeleton-shimmer": SkeletonShimmer,
  "determinate-progress": DeterminateProgress,
  "citation-chip": CitationChip,
  "message-actions": MessageActions,
  "message-minimap": MessageMinimap,
  "composer-states": ComposerStates,
  "error-retry": ErrorRetry,
  "push-drawer": PushDrawer,
  "stick-to-bottom": StickToBottom,
  "trace-shell": TraceShell,
  "reasoning-disclosure": ReasoningDisclosure,
  "plan-checklist": PlanChecklist,
  "terminal-stream": TerminalStream,
  "model-effort-trigger": ModelEffortTrigger,
  "sources-list": CitedSources,
  "queue-steer": QueueSteer,
  "work-log": WorkLogDemo,
};
