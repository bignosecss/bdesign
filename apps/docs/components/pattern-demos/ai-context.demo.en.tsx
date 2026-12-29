"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Context, type ContextBreakdownItem } from "@bdesign-react/Context";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Trace } from "@bdesign-react/Trace";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const LIMIT = 128000;

const STAGES: { used: number; items: ContextBreakdownItem[] }[] = [
  {
    used: 42000,
    items: [
      { id: "system", label: "System prompt", tokens: 4200 },
      { id: "tools", label: "Tools", tokens: 6800 },
      { id: "messages", label: "Messages", tokens: 25100 },
      { id: "attachments", label: "Attachments", tokens: 5900 },
    ],
  },
  {
    used: 97000,
    items: [
      { id: "system", label: "System prompt", tokens: 4200 },
      { id: "tools", label: "Tools", tokens: 6800 },
      { id: "messages", label: "Messages", tokens: 74200 },
      { id: "attachments", label: "Attachments", tokens: 11800 },
    ],
  },
  {
    used: 31000,
    items: [
      { id: "system", label: "System prompt", tokens: 4200 },
      { id: "tools", label: "Tools", tokens: 6800 },
      { id: "summary", label: "Compacted summary", tokens: 14200 },
      { id: "messages", label: "Recent turns", tokens: 5800 },
    ],
  },
];

const TRANSITIONS = [{ delay: 900 }, { delay: 1500 }, { delay: 1600 }];

export const ContextBudget = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = Math.min(controller.step, STAGES.length - 1);
  const stage = STAGES[step] ?? STAGES[0]!;
  const compacted = step >= 2;
  const streaming = step === 1 && !controller.reducedMotion;

  return (
    <ScenarioStage slug="context" title="Context" controller={controller}>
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
                toolbarEnd={
                  <Context
                    label="Context usage"
                    used={stage.used}
                    limit={LIMIT}
                    items={stage.items}
                    usageLabel="Context usage"
                    breakdownLabel="Token breakdown"
                  />
                }
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="Context conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Why is the checkout deploy so slow?</Bubble>
            </Message>
            <Message from="assistant" label="Assistant answer">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={
                    compacted
                      ? "Compacted the conversation summary"
                      : step >= 1
                        ? "Compared deployment logs"
                        : "Reading deployment logs"
                  }
                  status={step === 0 ? "running" : "done"}
                  meta={compacted ? `${contextPercent(stage.used)}% used` : undefined}
                />
                {step >= 1 ? (
                  <Markdown flash streaming={streaming} caret={false}>
                    {
                      "The slowdown started with the **14:05 deploy**, which rebuilt the checkout cache from scratch.\n\nCold starts pushed `p95` from 2.1 s to 6.8 s."
                    }
                  </Markdown>
                ) : null}
              </div>
            </Message>
            {step >= 1 ? (
              <Message from="user">
                <Bubble>Compare the two slowest deploys.</Bubble>
              </Message>
            ) : null}
            {step >= 2 ? (
              <Message from="assistant" label="Compacted context">
                <div className="flex w-full flex-col gap-2">
                  <Markdown>
                    {"The 14:05 and 13:40 deploys both rebuilt the cache after a lockfile change."}
                  </Markdown>
                </div>
              </Message>
            ) : null}
            {compacted ? (
              <Message from="system">
                Older turns were summarized to free context before the next question.
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

function contextPercent(used: number) {
  return Math.min(100, Math.max(0, Math.round((used / LIMIT) * 100)));
}
