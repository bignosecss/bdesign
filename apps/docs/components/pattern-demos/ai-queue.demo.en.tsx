"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput, type PromptInputQueuedItem } from "@bdesign-react/PromptInput";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useRef, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const TRANSITIONS = [{ delay: 900 }, { delay: 1900 }, { delay: 1800 }];

const SEED_QUEUE: PromptInputQueuedItem[] = [
  { id: "queue-shorter", text: "Make the subject line shorter." },
  { id: "queue-discount", text: "Lead with the 20% launch discount." },
];

const ANSWER_PARTIAL =
  "**Subject:** Cold-weather battery life, explained\n\nOpen with the range result.";
const ANSWER_FULL = [
  "**Subject:** Cold-weather battery life, explained",
  "",
  "Open with the cold-weather range result and the 20% launch discount.",
  "",
  "- Keep the body to two short paragraphs.",
  "- Close with the battery-care checklist from the brief.",
].join("\n");

export const QueueFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [queued, setQueued] = useState<PromptInputQueuedItem[]>([]);
  const [steered, setSteered] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState<string[]>([]);
  const seededRef = useRef(false);
  const seqRef = useRef(0);
  const step = controller.step;
  const generating = step < 2;

  useEffect(() => {
    seededRef.current = false;
    seqRef.current = 0;
    setValue("");
    setQueued([]);
    setSteered([]);
    setSubmitted([]);
  }, [controller.run]);

  useEffect(() => {
    if (step >= 1 && !seededRef.current) {
      seededRef.current = true;
      setQueued(SEED_QUEUE);
    }
  }, [step]);

  const addQueue = () => {
    const text = value.trim();
    if (!text || !generating) return;
    seqRef.current += 1;
    setQueued((items) => [...items, { id: `queued-${seqRef.current}`, text }]);
    setValue("");
  };

  const editQueue = (id: string) => {
    const item = queued.find((candidate) => candidate.id === id);
    if (!item) return;
    setQueued((items) => items.filter((candidate) => candidate.id !== id));
    setValue(item.text);
  };

  const removeQueue = (id: string) => {
    setQueued((items) => items.filter((candidate) => candidate.id !== id));
  };

  const steerQueue = (id: string) => {
    const item = queued.find((candidate) => candidate.id === id);
    if (!item) return;
    setQueued((items) => items.filter((candidate) => candidate.id !== id));
    setSteered((items) => [...items, item.text]);
  };

  const submit = () => {
    const text = value.trim();
    if (!text || generating) return;
    setSubmitted((items) => [...items, text]);
    setValue("");
  };

  return (
    <ScenarioStage slug="queue" title="Queue" controller={controller}>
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
                keyboardHint="Press Enter to send or queue, Shift+Enter for a new line."
                value={value}
                onValueChange={setValue}
                onSubmit={submit}
                onStop={() => undefined}
                state={generating ? "generating" : "idle"}
                queued={queued}
                onQueueAdd={generating ? addQueue : undefined}
                onQueueEdit={editQueue}
                onQueueSteer={steerQueue}
                onQueueRemove={removeQueue}
                queueLabel="Queued messages"
                steerLabel="Steer"
                editLabel="Edit queued message"
                removeLabel="Remove queued message"
                queuedAddLabel="Press Enter to queue the next message while generating."
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="Queued follow-ups conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Draft the launch email from the brief.</Bubble>
            </Message>
            <Message from="assistant" label="Assistant draft">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={generating ? "Drafting the launch email…" : "Drafted the launch email"}
                  status={generating ? "running" : "done"}
                />
                {step >= 1 ? (
                  <Markdown streaming={generating && !controller.reducedMotion} caret={false}>
                    {generating ? ANSWER_PARTIAL : ANSWER_FULL}
                  </Markdown>
                ) : null}
              </div>
            </Message>
            {steered.map((text, index) => (
              <Message key={`steered-${index}`} from="user" label="Steered follow-up">
                <Bubble>{text}</Bubble>
              </Message>
            ))}
            {submitted.map((text, index) => (
              <Message key={`submitted-${index}`} from="user">
                <Bubble>{text}</Bubble>
              </Message>
            ))}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};
