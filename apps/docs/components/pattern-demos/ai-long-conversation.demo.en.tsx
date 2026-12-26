"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageRail, type MessageRailItem } from "@bdesign-react/MessageRail";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { useEffect, useRef, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

export const LongConversation = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [activeOverride, setActiveOverride] = useState<number | null>(null);
  const [jumpTick, setJumpTick] = useState(0);
  const pendingJumpRef = useRef<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const step = controller.step;
  const latestUserIndex = Math.min(Math.floor(step / 2), RAIL_ITEMS.length - 1);
  const activeIndex = activeOverride ?? latestUserIndex;

  useEffect(() => {
    setActiveOverride(null);
  }, [controller.run]);

  const jumpToMessage = (index: number) => {
    const root = listRef.current;
    const region = root?.querySelector<HTMLElement>('[role="region"]');
    const target = root?.querySelector<HTMLElement>(`[data-rail-message="${index}"]`);
    if (!region || !target) return;
    const top =
      target.getBoundingClientRect().top -
      region.getBoundingClientRect().top +
      region.scrollTop -
      8;
    region.scrollTo({ top, behavior: "auto" });
  };

  // Runs after MessageScroller's stick-to-bottom effect on the jump render, so
  // the scroll lands on the target and its own scroll handler stops sticking.
  useEffect(() => {
    const index = pendingJumpRef.current;
    if (index === null) return;
    pendingJumpRef.current = null;
    jumpToMessage(index);
  }, [jumpTick]);

  return (
    <ScenarioStage slug="long-conversation" title="Long conversation" controller={controller}>
      <StageSurface>
        <Chat className="min-h-0 flex-1">
          <div className="relative min-h-0 flex-1">
            <MessageScroller
              ref={listRef}
              label="Conversation messages"
              stickToBottom
              jumpLabel="Jump to latest"
              className="h-full rounded-lg bg-surface-default ps-14 sm:ps-20"
            >
              {RAIL_ITEMS.map((item, index) => (
                <div key={item.id} data-rail-message={index} className="flex flex-col gap-3">
                  {step >= index * 2 ? (
                    <Message from="user">
                      <Bubble>{item.user}</Bubble>
                    </Message>
                  ) : null}
                  {step >= index * 2 + 1 && item.assistant ? (
                    <Message from="assistant">
                      <Markdown
                        flash
                        streaming={!controller.reducedMotion && step === index * 2 + 1}
                      >
                        {item.assistant}
                      </Markdown>
                    </Message>
                  ) : null}
                </div>
              ))}
            </MessageScroller>
            <MessageRail
              label="Conversation message minimap"
              items={RAIL_ITEMS}
              activeIndex={activeIndex}
              previewIndex={previewIndex}
              onPreviewIndexChange={setPreviewIndex}
              onJump={(_item, index) => {
                setActiveOverride(index);
                pendingJumpRef.current = index;
                setJumpTick((tick) => tick + 1);
              }}
            />
          </div>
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

const TRANSITIONS = [
  { delay: 500 },
  { delay: 650 },
  { delay: 550 },
  { delay: 650 },
  { delay: 550 },
  { delay: 650 },
  { delay: 650 },
  { delay: 600 },
];

const RAIL_ITEMS: MessageRailItem[] = [
  {
    id: "research",
    user: "Can you map the battery research for Wrenfield?",
    assistant:
      "I pulled the top 25 cited videos and grouped them by search intent.\n\nMost are informational queries about range and cold weather; commercial queries are a smaller, warmer segment.",
  },
  {
    id: "angle",
    user: "Which angle is strongest?",
    assistant:
      "Battery life in cold weather. It drives about 40% of buyer questions.\n\nThe mechanism is consistent across every source, so one explainer can cover the whole intent.",
  },
  {
    id: "drafts",
    user: "Turn that into three post ideas.",
    assistant:
      "Here are three post ideas from that research:\n\n1. Cold-weather range.\n2. Real charge length.\n3. Five habits that drain a battery.",
  },
  {
    id: "outline",
    user: "Start with the cold-weather outline.",
    assistant:
      "The outline covers the mechanism, the data, and a short buying checklist.\n\nEach section opens with the buyer question it answers, then cites the sources behind the claim.",
  },
];
