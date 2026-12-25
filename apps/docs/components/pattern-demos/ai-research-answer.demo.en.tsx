"use client";

import { Chat } from "@bdesign-react/Chat";
import { InlineCitation } from "@bdesign-react/InlineCitation";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { StatusIndicator } from "@bdesign-react/StatusIndicator";
import { StreamingText } from "@bdesign-react/StreamingText";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

export const ResearchAnswer = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = controller.step;
  const doneCount = step >= TRANSITIONS.length ? TOTAL_STEPS : Math.max(0, step - 1);
  const items: ToolTimelineItem[] = STEP_TITLES.map((titles, index) => {
    const status: NonNullable<ToolTimelineItem["status"]> =
      index < doneCount ? "done" : step >= 1 && index === doneCount ? "running" : "queued";
    return { id: STEP_IDS[index] ?? `step-${index}`, title: titles[status], status };
  });
  const heading =
    step >= TRANSITIONS.length
      ? "Researched in 3 steps"
      : `Running step ${Math.min(Math.max(step, 1), TRANSITIONS.length)} of 3`;
  const statusLabel =
    step >= TRANSITIONS.length
      ? "Research complete"
      : step === 1
        ? "Researching checkout deploys…"
        : step === 2
          ? "Reading deploy history…"
          : "Checking recent changes…";

  return (
    <ScenarioStage slug="research-answer" title="Research and answer" controller={controller}>
      <StageSurface>
        <Chat className="min-h-0 flex-1">
          <MessageScroller
            label="Research conversation"
            className="min-h-0 flex-1 rounded-lg bg-surface-default"
          >
            <Message from="user">Why is the checkout deploy so slow?</Message>
            {step >= 1 ? (
              <Message from="assistant" label="Research activity">
                <div className="flex w-full flex-col gap-3">
                  <StatusIndicator
                    variant={step === 1 && !controller.reducedMotion ? "shimmer" : "phase"}
                    label={statusLabel}
                    state={step >= TRANSITIONS.length ? "done" : "working"}
                  />
                  <ToolTimeline
                    label="Research steps"
                    heading={heading}
                    className="max-w-72"
                    items={items}
                  />
                </div>
              </Message>
            ) : null}
            {step >= TRANSITIONS.length ? (
              <Message from="assistant" label="Assistant answer">
                <StreamingText
                  variant="markdown"
                  segments={[
                    { id: "lead", content: "The slowdown started with " },
                    { id: "claim", content: "the 14:05 deploy", emphasis: true },
                    { id: "body", content: ", which rebuilt the checkout cache from scratch. " },
                    {
                      id: "source",
                      content: (
                        <InlineCitation
                          label="Source 1: wrenfield.com"
                          domain="wrenfield.com"
                          title="Checkout deploy timings, November 2026"
                        >
                          1
                        </InlineCitation>
                      ),
                    },
                  ]}
                />
              </Message>
            ) : null}
          </MessageScroller>
          <PromptInput
            label="Message"
            placeholder="Ask a follow-up…"
            submitLabel="Send"
            stopLabel="Stop generating"
            value={value}
            onValueChange={setValue}
            onSubmit={() => setValue("")}
          />
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TOTAL_STEPS = 3;
const TRANSITIONS = [{ delay: 500 }, { delay: 800 }, { delay: 800 }, { delay: 800 }];
const STEP_IDS = ["logs", "deploys", "changes"];
const STEP_TITLES = [
  { queued: "Search build logs", running: "Searching build logs", done: "Searched build logs" },
  {
    queued: "Read deploy history",
    running: "Reading deploy history",
    done: "Read deploy history",
  },
  {
    queued: "Check recent changes",
    running: "Checking recent changes",
    done: "Checked recent changes",
  },
] as const;
