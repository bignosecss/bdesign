"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Sources } from "@bdesign-react/Sources";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { WorkLog } from "@bdesign-react/WorkLog";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

export const ResearchAnswer = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = controller.step;
  const stepsDone = step >= 4;
  const answerComplete = step >= TRANSITIONS.length;
  const doneCount = stepsDone ? TOTAL_STEPS : Math.max(0, step - 1);
  const items: ToolTimelineItem[] = STEP_TITLES.map((titles, index) => {
    const status: NonNullable<ToolTimelineItem["status"]> =
      index < doneCount ? "done" : step >= 1 && index === doneCount ? "running" : "queued";
    return { id: STEP_IDS[index] ?? `step-${index}`, title: titles[status], status };
  });
  const heading = stepsDone
    ? "Researched in 3 steps"
    : `Running step ${Math.min(Math.max(step, 1), TOTAL_STEPS)} of 3`;

  return (
    <ScenarioStage slug="research-answer" title="Research and answer" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <ComposerLane>
              <PromptInput
                label="Message"
                placeholder="Ask a follow-up…"
                submitLabel="Send"
                stopLabel="Stop generating"
                value={value}
                onValueChange={setValue}
                onSubmit={() => setValue("")}
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="Research conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Why is the checkout deploy so slow?</Bubble>
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="Research activity">
                <WorkLog
                  status={stepsDone ? "done" : "running"}
                  title={heading}
                  announcement={stepsDone ? "Research complete" : "Researching"}
                  className="max-w-md"
                >
                  <ToolTimeline label="Research steps" items={items} />
                </WorkLog>
              </Message>
            ) : null}
            {step >= 4 ? (
              <Message from="assistant" label="Assistant answer">
                <div className="flex w-full flex-col gap-2">
                  <Markdown
                    citations={CITATIONS}
                    streaming={!answerComplete && !controller.reducedMotion}
                    flash
                    codeLabels={{
                      copy: "Copy code",
                      copied: "Copied",
                      failed: "Copy failed",
                      ariaLabel: "Copy code",
                    }}
                  >
                    {answerComplete ? ANSWER_FULL : ANSWER_LEAD}
                  </Markdown>
                  {answerComplete ? (
                    <Sources
                      heading="Sources"
                      summary="1 source"
                      label="Cited sources"
                      items={[
                        {
                          id: "deploy-timings",
                          title: "Checkout deploy timings, November 2026",
                          domain: "wrenfield.com",
                          href: "https://wrenfield.com/engineering/checkout-deploy-timings",
                        },
                      ]}
                    />
                  ) : null}
                </div>
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TOTAL_STEPS = 3;
const TRANSITIONS = [
  { delay: 500 },
  { delay: 800 },
  { delay: 800 },
  { delay: 800 },
  { delay: 700 },
];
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

const ANSWER_BODY =
  "The slowdown started with **the 14:05 deploy**[1][source-1], which rebuilt the checkout cache from scratch.";
const ANSWER_LEAD = [ANSWER_BODY, "", "[source-1]: citation:source-1"].join("\n");
const ANSWER_FULL = [
  ANSWER_BODY,
  "",
  "- Cold starts pushed checkout `p95` from 2.1\u00a0s to 6.8\u00a0s",
  "- The next deploy can skip the rebuild:",
  "",
  "```bash",
  "npm run deploy -- --warm-cache",
  "```",
  "",
  "[source-1]: citation:source-1",
].join("\n");

const CITATIONS = {
  "source-1": {
    label: "Source 1: wrenfield.com",
    domain: "wrenfield.com",
    title: "Checkout deploy timings, November 2026",
  },
};
