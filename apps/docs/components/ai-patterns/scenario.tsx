"use client";

import { Button } from "@bdesign-react/Button";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { getAiPatterns } from "@/lib/content/pages";
import { formatMessage } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";

export type ScenarioTransition = {
  /** Milliseconds before an auto-playing stage applies this transition. */
  delay: number;
  /** Manual gate id: applying this transition pauses until resolveGate() is called. */
  gate?: string;
};

export type ScenarioPhase = "idle" | "playing" | "waiting" | "stepping" | "done";

export type ScenarioController = {
  /** Number of transitions applied; the final state is transitions.length. */
  step: number;
  phase: ScenarioPhase;
  /** Active manual gate id while phase is "waiting". */
  gate: string | null;
  reducedMotion: boolean;
  inView: boolean;
  /** Increments whenever the scenario restarts; reset branch state on change. */
  run: number;
  stageRef: RefObject<HTMLDivElement | null>;
  /** Start the stage from step 0 (reduced-motion Play control). */
  play: () => void;
  /** Apply one transition (reduced-motion Next step control). */
  stepForward: () => void;
  /** Restart from step 0: auto-play in normal motion, idle in reduced motion. */
  replay: () => void;
  /** Continue after a manual decision; no-op unless a gate is active. */
  resolveGate: () => void;
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Tracks the OS reduced-motion preference. `ready` stays false until the first
 * effect reads matchMedia so an auto-starting stage never starts before the
 * reduced-motion preference is known.
 */
function useReducedMotionPreference() {
  const [state, setState] = useState({ reduced: false, ready: false });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      setState({ reduced: false, ready: true });
      return;
    }
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const apply = () => setState({ reduced: query.matches, ready: true });
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  return state;
}

/**
 * Reports whether the stage intersects the middle band of the viewport. The
 * scripted timeline pauses when this turns false and resumes on re-entry.
 */
function useStageInView(ref: RefObject<HTMLElement | null>) {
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
      { rootMargin: "-10% 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  return inView;
}

/**
 * Drives one docs-only scripted scenario from local data.
 *
 * Normal motion: starts once the stage is in view, advances on timers, pauses
 * offscreen, stops at manual gates and reaches a terminal step without looping.
 * Reduced motion: never auto-starts and runs no timers; Play and Next step
 * apply one transition per user action with instant state changes, while
 * manual gates behave the same.
 */
export function useScriptedScenario(transitions: ScenarioTransition[]): ScenarioController {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useStageInView(stageRef);
  const reduced = useReducedMotionPreference();
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<ScenarioPhase>("idle");
  const [gate, setGate] = useState<string | null>(null);
  const [run, setRun] = useState(0);

  const transitionsRef = useRef(transitions);
  transitionsRef.current = transitions;
  const reducedRef = useRef(reduced.reduced);
  reducedRef.current = reduced.reduced;
  const count = transitions.length;

  const enterStep = useCallback(
    (nextStep: number, transition: ScenarioTransition | undefined, manual: boolean) => {
      setStep(nextStep);
      if (transition?.gate) {
        setGate(transition.gate);
        setPhase("waiting");
        return;
      }
      if (nextStep >= transitionsRef.current.length) {
        setPhase("done");
        return;
      }
      setPhase(manual || reducedRef.current ? "stepping" : "playing");
    },
    [],
  );

  // Start once in view (normal motion), and translate between auto-play and
  // manual stepping when the motion preference changes mid-run.
  useEffect(() => {
    if (!reduced.ready) return;
    if (reduced.reduced) {
      setPhase((current) => (current === "playing" ? "stepping" : current));
      return;
    }
    setPhase((current) => (current === "stepping" ? "playing" : current));
    if (phase === "idle" && inView) {
      setPhase(count === 0 ? "done" : "playing");
    }
  }, [count, inView, phase, reduced.ready, reduced.reduced]);

  // Normal-motion timeline. Cleanup runs when the stage leaves view, so the
  // current transition waits until the stage is visible again.
  useEffect(() => {
    if (!reduced.ready || reduced.reduced) return;
    if (phase !== "playing" || !inView) return;
    if (step >= count) {
      setPhase("done");
      return;
    }
    const transition = transitionsRef.current[step];
    const timer = setTimeout(
      () => enterStep(step + 1, transition, false),
      Math.max(transition?.delay ?? 0, 0),
    );
    return () => clearTimeout(timer);
  }, [count, enterStep, inView, phase, reduced.ready, reduced.reduced, step]);

  const play = useCallback(() => {
    setRun((value) => value + 1);
    const first = transitionsRef.current[0];
    if (!first) {
      setStep(0);
      setGate(null);
      setPhase("done");
      return;
    }
    enterStep(1, first, true);
  }, [enterStep]);

  const stepForward = useCallback(() => {
    if (phase !== "stepping") return;
    if (step >= transitionsRef.current.length) {
      setPhase("done");
      return;
    }
    enterStep(step + 1, transitionsRef.current[step], true);
  }, [enterStep, phase, step]);

  const replay = useCallback(() => {
    setRun((value) => value + 1);
    setStep(0);
    setGate(null);
    setPhase(reducedRef.current ? "idle" : "playing");
  }, []);

  const resolveGate = useCallback(() => {
    if (phase !== "waiting") return;
    setGate(null);
    if (step >= transitionsRef.current.length) {
      setPhase("done");
      return;
    }
    setPhase(reducedRef.current ? "stepping" : "playing");
  }, [phase, step]);

  return {
    step,
    phase,
    gate,
    reducedMotion: reduced.reduced,
    inView,
    run,
    stageRef,
    play,
    stepForward,
    replay,
    resolveGate,
  };
}

/**
 * Shared stage shell: a labelled group carrying the scenario's step, phase,
 * gate and motion state for tests and reduced-motion CSS. The Play / Next step
 * / Replay control only appears under reduced motion; the DemoPreview frame
 * owns the always-visible Replay control for normal motion.
 */
export function ScenarioStage({
  slug,
  title,
  controller,
  children,
  className,
}: {
  slug: string;
  title: string;
  controller: ScenarioController;
  children: ReactNode;
  className?: string;
}) {
  const locale = useLocale();
  const labels = getAiPatterns(locale).labels;
  const reduced = controller.reducedMotion;
  const action =
    controller.phase === "idle"
      ? controller.play
      : controller.phase === "stepping"
        ? controller.stepForward
        : controller.replay;
  const actionLabel =
    controller.phase === "idle"
      ? labels.play
      : controller.phase === "stepping"
        ? labels.next
        : labels.replay;

  return (
    <div
      ref={controller.stageRef}
      role="group"
      aria-label={formatMessage(labels.stageAria, { name: title })}
      data-ai-pattern-stage={slug}
      data-demo={slug}
      data-scenario-phase={controller.phase}
      data-scenario-step={controller.step}
      data-scenario-run={controller.run}
      data-scenario-gate={controller.gate ?? undefined}
      data-motion={reduced ? "reduce" : "full"}
      data-playing={reduced ? "false" : controller.inView ? "true" : "false"}
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
    >
      {reduced ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-muted px-3 py-2">
          <p className="min-w-0 text-caption text-content-secondary">{labels.reducedMotionNote}</p>
          <Button type="button" variant="outlined" size="sm" onClick={action}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
      {children}
    </div>
  );
}

/** Bounded chat surface shared by the scripted stages. */
export function StageSurface({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex h-[34rem] w-full min-w-0 flex-col rounded-lg bg-surface-muted p-3 sm:h-[36rem]",
        className,
      )}
    >
      {children}
    </div>
  );
}
