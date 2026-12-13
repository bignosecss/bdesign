"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";

import styles from "./chat-demos.module.css";

/*
 * Demo stages for the AI chat vocabulary page. The page owns the titles and
 * prose and passes `playing`; each demo owns its loop, static paused state,
 * replay control and optional segmented mode control.
 */

export type ChatDemoProps = { playing: boolean };

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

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
      className={`${styles.root} ${wide ? styles.rootWide : ""} ${
        align === "start" ? styles.rootStart : ""
      }`}
      data-playing={playing ? "true" : "false"}
    >
      <div className={styles.content}>{children}</div>
      {segments}
      <button
        type="button"
        className={`${styles.replay} ${FOCUS_RING}`}
        aria-label={`Replay ${term}`}
        onClick={onReplay}
        disabled={!playing}
      >
        <span aria-hidden="true" className={styles.replayGlyph}>
          ↻
        </span>
        <span>Replay</span>
      </button>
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
    <div className={styles.segments} role="group" aria-label={label}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            className={`${styles.segmentButton} ${
              active ? styles.segmentButtonActive : ""
            } ${FOCUS_RING}`}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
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

function CheckIcon({ size = 10 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 12 12"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m2.6 6.2 2.3 2.3 4.5-4.8" />
    </svg>
  );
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
  const [runKey, setRunKey] = useState(0);
  const countRef = useRef(8);
  const startedRef = useRef(false);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing || startedRef.current) return;
    startedRef.current = true;
    setRunKey((key) => key + 1);
  }, [playing]);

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
      <div
        key={`${mode}-${replayKey}-${runKey}`}
        className={`${styles.streamCopy} ${
          mode === "smooth" ? styles.streamSmooth : ""
        } text-body-md leading-6 text-content-primary`}
        data-streaming={playing && mode === "smooth" ? "true" : undefined}
      >
        {visible > 0 ? <p>{BLUR_FIRST_WORDS.slice(0, visible).join(" ")}</p> : null}
        {visible > BLUR_FIRST_WORDS.length ? (
          <p>{BLUR_SECOND_WORDS.slice(0, visible - BLUR_FIRST_WORDS.length).join(" ")}</p>
        ) : null}
      </div>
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
      <p className={`${styles.caretLine} text-body-sm leading-6 text-content-primary`}>
        <span>{CARET_TEXT.slice(0, count)}</span>
        {showCaret ? <span className={styles.caret} aria-hidden="true" /> : null}
      </p>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Typewriter                                                               */
/* -------------------------------------------------------------------------- */

const TYPE_TEXT = "I can help with that. Let me pull the numbers.";

function Typewriter({ playing }: ChatDemoProps) {
  const seedRef = useRef(12);
  const { replayKey, replay } = useReplayKey();
  const { count, showCaret } = useStreamingText({
    playing,
    replayKey,
    text: TYPE_TEXT,
    seedRef,
    intervalMs: 45,
    hideDelayMs: 900,
    restartDelayMs: 2200,
  });

  const handleReplay = () => {
    seedRef.current = 0;
    replay();
  };

  return (
    <Frame term="typewriter" playing={playing} onReplay={handleReplay} align="start">
      <p className={`${styles.caretLine} text-body-sm leading-6 text-content-primary`}>
        <span>{TYPE_TEXT.slice(0, count)}</span>
        {showCaret ? <span className={styles.caret} aria-hidden="true" /> : null}
      </p>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Progressive markdown                                                     */
/* -------------------------------------------------------------------------- */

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
      <p className={`${styles.mdCopy} text-body-sm leading-6 text-content-primary`}>
        {chunks >= 1 ? "The strongest angle is " : null}
        {chunks >= 2 ? <strong className={styles.mdCommit}>battery life</strong> : null}
        {chunks >= 3
          ? " — it drives 40% of buyer questions and appears in 12 of the top 20 cited pages."
          : null}
      </p>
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
      <p key={replayKey} className={`${styles.shimmer} text-label-md`}>
        Thinking about your request…
      </p>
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
      <p className={`${styles.dotsRow} text-body-sm text-content-secondary`}>
        <span key={replayKey} className={styles.dots} aria-hidden="true">
          <span className={styles.dotPoint} />
          <span className={styles.dotPoint} />
          <span className={styles.dotPoint} />
        </span>
        <span>Assistant is thinking</span>
      </p>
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
      <p className={`${styles.ticker} ${done ? styles.tickerDone : ""} text-body-sm`}>
        <span className={styles.tickerDot} aria-hidden="true" />
        <span className="tabular-nums">{done ? "Worked for 4s" : `Working ${seconds}s`}</span>
      </p>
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
      <p className={`${styles.phase} text-body-sm text-content-secondary`}>
        <span className={styles.phaseDot} aria-hidden="true" />
        <span key={`${replayKey}-${phaseIndex}`} className={styles.phaseLabel}>
          {phase}
        </span>
      </p>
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

  return (
    <Frame term="tool-call timeline" playing={playing} onReplay={replay}>
      <div className={styles.timeline}>
        <p className={`${styles.timelineHead} text-caption text-content-secondary tabular-nums`}>
          {head}
        </p>
        <ul className={styles.timelineList}>
          {TOOLS.slice(0, rowCount).map((tool, index) => {
            const done = allDone || index < rowCount - 1;
            return (
              <li
                key={tool.label}
                className={`${styles.timelineRow} ${done ? styles.timelineRowDone : ""} text-body-sm`}
              >
                <span className={styles.timelineDot} aria-hidden="true">
                  {done ? <CheckIcon /> : <span className={styles.timelineSpinner} />}
                </span>
                <span className={`${styles.timelineIcon} text-content-secondary`}>
                  <ToolIcon name={tool.icon} />
                </span>
                <span>{tool.label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 10. Crossfade swap                                                          */
/* -------------------------------------------------------------------------- */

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
      <div
        className={`${styles.swap} ${mode === "cut" ? styles.swapCut : ""} ${
          showDone ? styles.swapShowDone : ""
        }`}
      >
        <div
          className={`${styles.swapState} ${styles.swapRunning}`}
          aria-hidden={showDone ? "true" : undefined}
        >
          <p className={`${styles.runLabel} text-caption text-content-secondary`}>
            Running 4 tools
          </p>
          <p className={`${styles.runRow} text-body-sm`}>
            <span className={styles.miniSpinner} aria-hidden="true" />
            Scrubbing YouTube videos
          </p>
          <p className={`${styles.runRow} text-body-sm`}>
            <span className={styles.doneMark} aria-hidden="true" />
            Writing capabilities
          </p>
        </div>
        <div
          className={`${styles.swapState} ${styles.swapDone}`}
          aria-hidden={showDone ? undefined : "true"}
        >
          <p className={`${styles.exec} text-caption`}>
            <CheckIcon />
            Executed YouTube Citations Agent
          </p>
          <div className={`${styles.miniCard} border border-border-default bg-surface-default`}>
            <span className={`${styles.miniCardIcon} text-warning-base`} aria-hidden="true">
              <ToolIcon name="doc" />
            </span>
            <span className={styles.miniCardBody}>
              <strong className="text-content-primary">25 New Blogs for Citations</strong>
              <span className="text-content-tertiary">Wrenfield blogs</span>
            </span>
            <span className={styles.openPill}>Open</span>
          </div>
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
  const bodyId = useId();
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
      <article
        className={`${styles.toolCard} w-full border border-border-default bg-surface-default`}
      >
        <button
          type="button"
          className={`${styles.toolCardHeader} ${FOCUS_RING} text-content-primary`}
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => {
            setTouched(true);
            setOpen((value) => !value);
          }}
        >
          <span className={`${styles.toolCardIcon} text-content-tertiary`} aria-hidden="true">
            <ToolIcon name="search" />
          </span>
          <span className={`${styles.toolCardTitle} text-label-sm`}>Searched the web</span>
          <span className={`${styles.toolCardMeta} text-caption text-content-tertiary`}>
            12 results
          </span>
          <span
            className={`${styles.toolCardChevron} ${
              open ? styles.toolCardChevronOpen : ""
            } text-content-tertiary`}
            aria-hidden="true"
          >
            ▾
          </span>
        </button>
        <div
          id={bodyId}
          className={`${styles.toolCardBody} ${open ? styles.toolCardBodyOpen : ""}`}
          aria-hidden={open ? undefined : "true"}
        >
          <div className={styles.toolCardInner}>
            <ul className={styles.toolCardSources}>
              <li className={styles.toolCardSource}>
                <b className="font-medium text-content-primary">wrenfield.com</b>
                <span>Battery life guide</span>
                <span className="text-content-tertiary">1</span>
              </li>
              <li className={styles.toolCardSource}>
                <b className="font-medium text-content-primary">ebike-review.com</b>
                <span>Range in cold weather</span>
                <span className="text-content-tertiary">2</span>
              </li>
              <li className={styles.toolCardSource}>
                <b className="font-medium text-content-primary">reddit.com</b>
                <span>r/ebikes battery thread</span>
                <span className="text-content-tertiary">3</span>
              </li>
            </ul>
          </div>
        </div>
      </article>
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
      <div
        key={replayKey}
        className={`${styles.approval} w-full border border-border-default bg-surface-default`}
      >
        <h4 className={`${styles.approvalTitle} text-body-sm`}>Publish 3 drafts to Wrenfield?</h4>
        <p className={`${styles.approvalSub} text-caption text-content-tertiary`}>
          This makes them public on your blog and newsletter.
        </p>

        {result === "idle" ? (
          <div className={styles.approvalActions}>
            <button
              type="button"
              className={`${styles.approvalButton} ${styles.approvalButtonPrimary} ${FOCUS_RING}`}
              onClick={() => setResult("approved")}
            >
              Allow
            </button>
            <button
              type="button"
              className={`${styles.approvalButton} ${FOCUS_RING} text-content-primary`}
              onClick={() => setResult("denied")}
            >
              Deny
            </button>
          </div>
        ) : null}

        {result === "approved" ? (
          <p role="status" className={`${styles.approvalResult} text-success-base`}>
            <span aria-hidden="true">✓</span> Approved — drafts are live
          </p>
        ) : null}
        {result === "denied" ? (
          <p role="status" className={`${styles.approvalResult} text-error-base`}>
            <span aria-hidden="true">✕</span> Denied — nothing was published
          </p>
        ) : null}
      </div>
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
      <div className={`${styles.skeletonDemo} ${showReal ? styles.skeletonShowReal : ""}`}>
        <div key={replayKey} className={styles.skeletonState} aria-hidden="true">
          <div className={styles.skeletonLines}>
            <span className={styles.skeletonLine} />
            <span className={styles.skeletonLine} />
            <span className={styles.skeletonLine} />
            <span className={styles.skeletonLine} />
          </div>
        </div>
        <div className={styles.realState} aria-hidden={showReal ? undefined : "true"}>
          <p className={`${styles.realText} text-body-sm leading-6 text-content-primary`}>
            Battery life is the strongest angle for Wrenfield right now. Three drafts are ready for
            review.
          </p>
        </div>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 14. Determinate progress                                                    */
/* -------------------------------------------------------------------------- */

const RING_RADIUS = 24;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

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

  const rounded = Math.round(pct);
  const offset = RING_CIRCUMFERENCE * (1 - pct / 100);

  const handleReplay = () => {
    seedRef.current = 0;
    replay();
  };

  return (
    <Frame term="determinate progress" playing={playing} onReplay={handleReplay}>
      <div className={styles.progressDemo}>
        <progress
          className={styles.srOnly}
          max={100}
          value={rounded}
          aria-label="Indexing 25 sources"
        />
        <div className={styles.ring} aria-hidden="true">
          <svg className={styles.ringSvg} width="64" height="64" viewBox="0 0 60 60">
            <circle
              className={styles.ringTrack}
              cx="30"
              cy="30"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="4"
            />
            <circle
              className={styles.ringValue}
              cx="30"
              cy="30"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              style={{ strokeDashoffset: offset }}
            />
          </svg>
          <span className={`${styles.ringNumber} text-body-sm tabular-nums`}>{rounded}%</span>
        </div>
        <p className={`${styles.ringLabel} text-caption text-content-secondary`}>
          Indexing 25 sources
        </p>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 15. Citation chip                                                           */
/* -------------------------------------------------------------------------- */

function CitationChip({ playing }: ChatDemoProps) {
  const [show, setShow] = useState(false);
  const [interaction, setInteraction] = useState<"idle" | "hover">("idle");
  const citeRef = useRef<HTMLSpanElement>(null);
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

  const open = () => {
    setInteraction("hover");
    setShow(true);
  };

  const close = () => {
    if (citeRef.current?.contains(document.activeElement)) return;
    setInteraction("idle");
    setShow(false);
  };

  const handleReplay = () => {
    setInteraction("idle");
    setShow(false);
    replay();
  };

  return (
    <Frame term="citation chip" playing={playing} onReplay={handleReplay}>
      <p className={`${styles.citeSentence} text-body-sm leading-6 text-content-primary`}>
        Battery life
        <span ref={citeRef} className={styles.citeWrap}>
          <button
            type="button"
            className={`${styles.citeChip} ${FOCUS_RING} text-caption`}
            aria-label="Source 1: wrenfield.com"
            onMouseEnter={open}
            onMouseLeave={close}
            onFocus={open}
            onBlur={close}
          >
            1
          </button>
          <span
            className={`${styles.citeCard} ${show ? styles.citeCardShown : ""}`}
            aria-hidden={show ? undefined : "true"}
          >
            <span className={`${styles.citeDomain} text-caption text-content-tertiary`}>
              wrenfield.com
            </span>
            <span className={`${styles.citeTitle} text-caption text-content-primary`}>
              E-bike battery life and health: the 2026 buyer guide
            </span>
          </span>
        </span>{" "}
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
  const [interaction, setInteraction] = useState<"idle" | "hover">("idle");
  const demoRef = useRef<HTMLDivElement>(null);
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
          timer = setTimeout(run, 1100);
        }, 2000);
      }, 1100);
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, replayKey, interaction]);

  const open = () => {
    setInteraction("hover");
    setShow(true);
  };

  const close = () => {
    if (demoRef.current?.contains(document.activeElement)) return;
    setInteraction("idle");
    setShow(false);
  };

  const handleReplay = () => {
    setInteraction("idle");
    setShow(false);
    replay();
  };

  return (
    <Frame term="message actions" playing={playing} onReplay={handleReplay}>
      <div
        ref={demoRef}
        className={`${styles.messageDemo} ${FOCUS_RING}`}
        tabIndex={0}
        role="group"
        aria-label="Assistant message with actions"
        onMouseEnter={open}
        onMouseLeave={close}
        onFocus={open}
        onBlur={(event) => {
          if (
            !(event.relatedTarget instanceof Node) ||
            !event.currentTarget.contains(event.relatedTarget)
          ) {
            close();
          }
        }}
      >
        <div
          className={`${styles.bubble} border border-border-default bg-surface-default text-body-sm`}
        >
          Battery life is the strongest angle. I drafted three ads around it.
        </div>
        <div
          className={`${styles.messageActions} ${show ? styles.messageActionsShown : ""}`}
          inert={!show}
        >
          <button
            type="button"
            className={`${styles.messageActionButton} ${FOCUS_RING} text-caption`}
          >
            Copy
          </button>
          <button
            type="button"
            className={`${styles.messageActionButton} ${FOCUS_RING} text-caption`}
          >
            Retry
          </button>
          <button
            type="button"
            className={`${styles.messageActionButton} ${FOCUS_RING} text-caption`}
          >
            Good
          </button>
          <button
            type="button"
            className={`${styles.messageActionButton} ${FOCUS_RING} text-caption`}
          >
            Bad
          </button>
        </div>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 17. Composer states                                                         */
/* -------------------------------------------------------------------------- */

function ComposerStates({ playing }: ChatDemoProps) {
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
    replay();
  };

  return (
    <Frame term="composer states" playing={playing} onReplay={handleReplay}>
      <div className={`${styles.composer} w-full border border-border-strong bg-surface-default`}>
        <div className={styles.composerChips}>
          {hasChip ? (
            <span className={`${styles.attachChip} text-caption text-content-secondary`}>
              <span aria-hidden="true">
                <ToolIcon name="doc" />
              </span>
              <b className="font-medium text-content-primary">brief.pdf</b>
              <span aria-hidden="true">×</span>
            </span>
          ) : null}
        </div>
        <input
          className={`${styles.composerInput} text-body-sm`}
          type="text"
          placeholder="Ask a question or make a change"
          aria-label="Message"
          readOnly
        />
        <div className={styles.composerBar}>
          <span className={`${styles.composerPlus} text-content-secondary`} aria-hidden="true">
            +
          </span>
          <button
            type="button"
            className={`${styles.sendButton} ${generating ? styles.sendButtonGenerating : ""} ${
              FOCUS_RING
            }`}
            aria-label={generating ? "Stop generating" : "Send"}
            onClick={() => {
              setTouched(true);
              setHasChip(true);
              setGenerating((value) => !value);
            }}
          >
            <svg
              className={`${styles.sendArrow} ${styles.sendIcon}`}
              viewBox="0 0 14 14"
              width="12"
              height="12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 12V3" />
              <path d="M3.5 6.5 7 3l3.5 3.5" />
            </svg>
            <svg
              className={`${styles.sendStop} ${styles.sendIcon}`}
              viewBox="0 0 14 14"
              width="12"
              height="12"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="4" y="4" width="6" height="6" rx="1.2" />
            </svg>
          </button>
        </div>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 18. Error + retry                                                           */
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
      <div className={styles.errorDemo}>
        <div
          className={`${styles.errorBubble} ${failed ? styles.errorBubbleFailed : ""} border ${
            failed ? "border-error-base" : "border-border-default"
          } bg-surface-default text-body-sm`}
        >
          Battery life is the strongest angle. I drafted three ads —
        </div>
        <div
          className={`${styles.errorLine} ${
            failed ? styles.errorLineShown : ""
          } text-caption text-error-base`}
          inert={!failed}
        >
          <span aria-hidden="true">!</span>
          <span>Response failed</span>
          <button
            type="button"
            className={`${styles.retryButton} ${FOCUS_RING} text-caption`}
            onClick={retry}
          >
            Retry
          </button>
        </div>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 19. Push drawer                                                             */
/* -------------------------------------------------------------------------- */

function PushDrawer({ playing }: ChatDemoProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"push" | "overlay">("push");
  const [touched, setTouched] = useState(false);
  const panelId = useId();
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
    setOpen(false);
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
      <div className={styles.drawerWrap}>
        <div
          className={`${styles.drawer} ${open ? styles.drawerOpen : ""} ${
            mode === "overlay" ? styles.drawerOverlay : ""
          } border border-border-default bg-surface-default`}
        >
          <div className={styles.chatPane}>
            <h4 className={`${styles.chatPaneHead} text-label-sm`}>Battery life and health</h4>
            <p className={`${styles.chatPaneText} text-body-sm text-content-secondary`}>
              Battery life is now the strongest angle for Wrenfield. I drafted 25 blog topics from
              the top cited videos.
            </p>
          </div>
          <div
            id={panelId}
            className={`${styles.drawerPanel} bg-surface-raised`}
            aria-hidden={open ? undefined : "true"}
          >
            <div className={styles.drawerPanelInner}>
              <h4 className={`${styles.panelHead} text-label-sm`}>25 New Blogs</h4>
              <span className={styles.panelRow} />
              <span className={styles.panelRow} />
              <span className={styles.panelRow} />
              <span className={styles.openPill}>Open</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          className={`${styles.drawerButton} ${FOCUS_RING} text-caption text-content-primary`}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => {
            setTouched(true);
            setOpen((value) => !value);
          }}
        >
          {open ? "Close panel" : "Open artifact"}
        </button>
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* 20. Stick to bottom                                                         */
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
  const [canJump, setCanJump] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextIndexRef = useRef(5);
  const stickRef = useRef(true);
  const { replayKey, replay } = useReplayKey();

  useEffect(() => {
    if (!playing) return;

    setLines(makeInitialStickLines());
    nextIndexRef.current = 5;
    stickRef.current = true;
    setCanJump(false);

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

  useEffect(() => {
    const box = scrollRef.current;
    if (!box || !stickRef.current) return;
    box.scrollTop = box.scrollHeight;
  }, [lines]);

  const handleScroll = () => {
    const box = scrollRef.current;
    if (!box) return;
    const distance = box.scrollHeight - box.scrollTop - box.clientHeight;
    setCanJump(distance > 40);
    if (distance < 8) {
      stickRef.current = true;
    } else if (distance > 40) {
      stickRef.current = false;
    }
  };

  const jumpToLatest = () => {
    const box = scrollRef.current;
    if (!box) return;
    stickRef.current = true;
    setCanJump(false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: box.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  };

  const handleReplay = () => {
    stickRef.current = true;
    setCanJump(false);
    setLines(makeInitialStickLines());
    nextIndexRef.current = 5;
    replay();
  };

  return (
    <Frame term="stick to bottom" playing={playing} onReplay={handleReplay} wide>
      <div className={styles.scrollWrap}>
        <div className={`${styles.scrollShell} border border-border-default bg-surface-default`}>
          <div
            className={styles.scrollRegion}
            ref={scrollRef}
            tabIndex={0}
            role="region"
            aria-label="Conversation messages"
            onScroll={handleScroll}
            onWheel={(event) => {
              if (event.deltaY < 0) stickRef.current = false;
            }}
            onTouchMove={() => {
              stickRef.current = false;
            }}
          >
            <ul className={styles.scrollInner}>
              {lines.map((line) => (
                <li
                  key={line.id}
                  className={`${styles.scrollMessage} ${
                    line.user ? styles.scrollMessageUser : ""
                  } text-caption`}
                >
                  {line.text}
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            className={`${styles.jumpPill} ${canJump ? styles.jumpPillShown : ""} ${
              FOCUS_RING
            } text-caption`}
            inert={!canJump}
            onClick={jumpToLatest}
          >
            Jump to latest <span aria-hidden="true">↓</span>
          </button>
        </div>
        <p className={`${styles.scrollHint} text-caption text-content-secondary`}>
          Scroll up to break the stick
        </p>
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
  "composer-states": ComposerStates,
  "error-retry": ErrorRetry,
  "push-drawer": PushDrawer,
  "stick-to-bottom": StickToBottom,
};
