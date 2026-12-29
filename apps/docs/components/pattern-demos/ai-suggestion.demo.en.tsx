"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Suggestion, type SuggestionItem } from "@bdesign-react/Suggestion";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const ITEMS: SuggestionItem[] = [
  {
    id: "deploy",
    label: "Why is the checkout deploy slow?",
    prompt: "Why is the checkout deploy slow?",
  },
  {
    id: "tests",
    label: "Run the sync tests and summarize failures.",
    prompt: "Run the sync tests and summarize failures.",
  },
  {
    id: "email",
    label: "Draft a launch email from the brief.",
    prompt: "Draft a launch email from the brief.",
  },
];

const ANSWERS: Record<string, string> = {
  deploy:
    "The 14:05 deploy rebuilt the checkout cache from scratch, pushing `p95` from 2.1 s to 6.8 s.",
  tests: "All sync tests pass after adding the retry guard; one queued follow-up remains.",
  email:
    "**Subject:** Cold-weather battery life, explained\n\nOpen with the range result and the 20% launch discount.",
};

const TRANSITIONS = [{ delay: 1000 }, { delay: 1500 }, { delay: 1600 }];

export const SuggestionPrompts = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState<string | null>(null);
  const step = controller.step;
  const manual = pickedId !== null || customPrompt !== null;
  const activeId = pickedId ?? (step >= 1 ? "deploy" : null);
  const activeItem = ITEMS.find((item) => item.id === activeId);
  const promptText = customPrompt ?? (activeItem ? (activeItem.prompt ?? activeItem.label) : "");
  const answer = customPrompt
    ? "This is a scripted demo. Pick one of the suggested prompts to see a full answer."
    : activeId
      ? (ANSWERS[activeId] ?? ANSWERS.deploy ?? "")
      : "";
  const showConversation = manual || step >= 1;
  const running = !manual && step === 1;
  const answered = manual || step >= 2;
  const streaming = !manual && step === 2 && !controller.reducedMotion;

  useEffect(() => {
    setPickedId(null);
    setCustomPrompt(null);
    setValue("");
  }, [controller.run]);

  const pick = (item: SuggestionItem) => {
    setPickedId(item.id);
    setCustomPrompt(null);
  };

  const submit = () => {
    const text = value.trim();
    if (!text) return;
    setCustomPrompt(text);
    setPickedId(null);
    setValue("");
  };

  return (
    <ScenarioStage slug="suggestion" title="Suggestion" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <ComposerLane>
              <PromptInput
                label="Message"
                placeholder="Ask anything…"
                submitLabel="Send"
                stopLabel="Stop generating"
                value={value}
                onValueChange={setValue}
                onSubmit={submit}
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="Suggestion conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            {showConversation ? (
              <>
                <Message from="user">
                  <Bubble>{promptText}</Bubble>
                </Message>
                <Message from="assistant" label="Assistant answer">
                  <div className="flex w-full flex-col gap-2">
                    <Trace
                      title={running ? "Thinking about your prompt…" : "Answered"}
                      status={running ? "running" : "done"}
                    />
                    {answered ? (
                      <Markdown streaming={streaming} caret={false}>
                        {answer}
                      </Markdown>
                    ) : null}
                  </div>
                </Message>
              </>
            ) : (
              <div className="flex flex-col gap-3 px-2 py-4">
                <div className="flex flex-col gap-1">
                  <p className="text-label-md text-content-primary">Where should we start?</p>
                  <p className="text-body-sm text-content-secondary">
                    Pick a suggestion to send it straight into the composer.
                  </p>
                </div>
                <Suggestion
                  label="Suggested prompts"
                  items={ITEMS}
                  onSelect={pick}
                  disabled={running}
                />
              </div>
            )}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};
