"use client";

import { Button } from "@bdesign-react/Button";
import { Card } from "@bdesign-react/Card";
import { ChatApproval } from "@bdesign-react/ChatApproval";
import { ChatArtifactPanel, type ChatArtifactPanelHandle } from "@bdesign-react/ChatArtifactPanel";
import { ChatCitation } from "@bdesign-react/ChatCitation";
import { ChatComposer } from "@bdesign-react/ChatComposer";
import { ChatMessage } from "@bdesign-react/ChatMessage";
import { ChatMessageList } from "@bdesign-react/ChatMessageList";
import { ChatMessageRail, type ChatMessageRailItem } from "@bdesign-react/ChatMessageRail";
import { ChatStatus } from "@bdesign-react/ChatStatus";
import { ChatStreamingText } from "@bdesign-react/ChatStreamingText";
import { ChatToolCall } from "@bdesign-react/ChatToolCall";
import { ChatToolTimeline } from "@bdesign-react/ChatToolTimeline";
import { Chip } from "@bdesign-react/Chip";
import { Progress } from "@bdesign-react/Progress";
import { Skeleton } from "@bdesign-react/Skeleton";
import { Text } from "@bdesign-react/Text";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/cn";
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

const BLUR_FIRST_WORDS =
  "Based on your marketing meeting, I noticed that battery life is a major focus for the SEO team.".split(
    " ",
  );
const BLUR_SECOND_WORDS =
  "Prompt volumes exceed 5,000 a week, so it is a good one to focus on.".split(" ");
const BLUR_WORD_COUNT = BLUR_FIRST_WORDS.length + BLUR_SECOND_WORDS.length;

function StreamingBlurIn({ playing }: ChatDemoProps) {
  const [mode, setMode] = useState<"smooth" | "raw">("smooth");
  const [visible, setVisible] = useState(8);
  const countRef = useRef(8);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    let current = countRef.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setVisible(current);

    const step = () => {
      if (cancelled || current >= BLUR_WORD_COUNT) return;
      current += 1;
      countRef.current = current;
      setVisible(current);
      timer = setTimeout(step, 60);
    };

    timer = setTimeout(step, 0);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey, mode]);

  const restart = (nextMode: "smooth" | "raw") => {
    countRef.current = 0;
    setVisible(0);
    setMode(nextMode);
    replay();
  };

  const blocks = [
    BLUR_FIRST_WORDS.slice(0, Math.min(visible, BLUR_FIRST_WORDS.length)).join(" "),
    visible > BLUR_FIRST_WORDS.length
      ? BLUR_SECOND_WORDS.slice(0, visible - BLUR_FIRST_WORDS.length).join(" ")
      : "",
  ].filter(Boolean);

  return (
    <Frame
      term="streaming blur-in"
      playing={playing}
      onReplay={() => restart(mode)}
      align="start"
      segments={
        <Segmented
          label="Streaming mode"
          value={mode}
          options={[
            { value: "smooth", label: "Smooth" },
            { value: "raw", label: "Raw" },
          ]}
          onChange={restart}
        />
      }
    >
      {mode === "smooth" ? (
        <ChatStreamingText
          key={`smooth-${replayKey}`}
          variant="fade"
          blocks={blocks}
          className="w-full max-w-md"
        />
      ) : (
        <div className="flex w-full max-w-md flex-col gap-3 text-body-md leading-5 text-content-primary">
          {blocks.map((block, index) => (
            <p key={index}>{block}</p>
          ))}
        </div>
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
      <ChatStreamingText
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
      <ChatStreamingText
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
      <ChatStreamingText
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
      <ChatStatus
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
      <ChatStatus key={replayKey} variant="dots" label="Assistant is thinking" state="thinking" />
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
      <ChatStatus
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
      <ChatStatus variant="phase" label={phase} state="thinking" />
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

function ToolTimeline({ playing }: ChatDemoProps) {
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
      <ChatToolTimeline label="Tool activity" heading={head} items={items} className="max-w-sm" />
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
          <ChatToolTimeline
            label="Running tools"
            heading="Running 2 tools"
            items={CROSSFADE_RUNNING}
          />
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
          <ChatToolTimeline
            label="Executed tools"
            heading="Executed 2 tools"
            items={CROSSFADE_DONE}
          />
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
      <ChatToolCall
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
            <b className="font-medium text-content-primary">wrenfield.com</b>
            <span className="min-w-0 flex-1">Battery life guide</span>
            <span className="text-content-tertiary">1</span>
          </li>
          <li className="flex gap-2 border-b border-border-default pb-2">
            <b className="font-medium text-content-primary">ebike-review.com</b>
            <span className="min-w-0 flex-1">Range in cold weather</span>
            <span className="text-content-tertiary">2</span>
          </li>
          <li className="flex gap-2">
            <b className="font-medium text-content-primary">reddit.com</b>
            <span className="min-w-0 flex-1">r/ebikes battery thread</span>
            <span className="text-content-tertiary">3</span>
          </li>
        </ul>
      </ChatToolCall>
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
      <ChatApproval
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
        <Text as="p" role="status" size="caption" tone="secondary">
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
            <Text as="p" size="body-sm" className="leading-6 text-content-primary">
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
      <p className="w-full max-w-md text-body-sm leading-6 text-content-primary">
        Battery life{" "}
        <ChatCitation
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
        </ChatCitation>{" "}
        is the strongest angle for Wrenfield.
      </p>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 16. Message actions                                                         */
/* -------------------------------------------------------------------------- */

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
      <ChatMessage
        from="assistant"
        actionsOpen={show}
        onActionsOpenChange={setShow}
        label="Assistant message with actions"
        className="w-full max-w-sm"
        actions={
          <>
            <Button variant="text" size="xs">
              Copy
            </Button>
            <Button variant="text" size="xs">
              Retry
            </Button>
            <Button variant="text" size="xs">
              Good
            </Button>
            <Button variant="text" size="xs">
              Bad
            </Button>
          </>
        }
      >
        Battery life is the strongest angle. I drafted three ads around it.
      </ChatMessage>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 17. Message minimap                                                         */
/* -------------------------------------------------------------------------- */

const MINIMAP_ITEMS: ChatMessageRailItem[] = [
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
    const target = root?.querySelector<HTMLElement>(`[data-minimap-message="${index}"]`);
    if (!region || !target) return;

    const top =
      target.getBoundingClientRect().top -
      region.getBoundingClientRect().top +
      region.scrollTop -
      8;
    region.scrollTo({ top, behavior: "auto" });
  };

  const handleReplay = () => {
    setActiveIndex(0);
    setPreviewIndex(null);
  };

  return (
    <Frame term="message minimap" playing={playing} onReplay={handleReplay} wide>
      <div className="flex w-full max-w-md flex-col gap-2">
        <div className="relative h-72 w-full rounded-lg border border-border-default bg-surface-default">
          <ChatMessageList
            ref={listRef}
            label="Minimap demo conversation"
            className="h-full rounded-lg ps-20"
          >
            {MINIMAP_ITEMS.map((item, index) => (
              <div key={item.id} className="flex flex-col gap-3">
                <ChatMessage from="user" data-minimap-message={index}>
                  {item.user}
                </ChatMessage>
                {item.assistant ? (
                  <ChatMessage from="assistant">{item.assistant}</ChatMessage>
                ) : null}
              </div>
            ))}
          </ChatMessageList>
          <ChatMessageRail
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
        <Text size="caption" tone="secondary">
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
      <ChatComposer
        label="Message"
        value={value}
        onValueChange={setValue}
        onSubmit={() => {
          setTouched(true);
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
      <ChatMessage
        from="assistant"
        state={failed ? "error" : "complete"}
        onRetry={retry}
        label="Assistant message with a failure"
        className="w-full max-w-sm"
      >
        Battery life is the strongest angle. I drafted three ads —
      </ChatMessage>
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
  const panelRef = useRef<ChatArtifactPanelHandle>(null);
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
        <ChatArtifactPanel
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
              <Text size="caption" tone="secondary">
                Drafts grouped by search intent.
              </Text>
            </div>
          }
        >
          <div className="flex flex-col gap-2 p-3">
            <Text size="label-sm">Battery life and health</Text>
            <Text size="body-sm" tone="secondary">
              Battery life is now the strongest angle for Wrenfield. I drafted 25 blog topics from
              the top cited videos.
            </Text>
          </div>
        </ChatArtifactPanel>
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
        <ChatMessageList
          label="Conversation messages"
          stickToBottom
          className="h-40 w-full rounded-lg border border-border-default bg-surface-default"
        >
          {lines.map((line) => (
            <ChatMessage key={line.id} from={line.user ? "user" : "assistant"}>
              {line.text}
            </ChatMessage>
          ))}
        </ChatMessageList>
        <Text size="caption" tone="secondary">
          Scroll up to break the stick
        </Text>
      </div>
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
  "tool-timeline": ToolTimeline,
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
};
