"use client";

import { useRef, useState } from "react";
import { Bubble } from "../Bubble/Bubble";
import { Message } from "../Message/Message";
import { MessageScroller } from "../MessageScroller/MessageScroller";
import { MessageRail, type MessageRailItem } from "./MessageRail";

const RAIL_ITEMS: MessageRailItem[] = [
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

export const ConversationRail = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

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
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    region.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="relative h-72 w-full max-w-md rounded-lg border border-border-default bg-surface-default">
      <MessageScroller
        ref={listRef}
        label="Demo conversation"
        className="h-full rounded-lg ps-12 pe-2 sm:pe-12"
      >
        {RAIL_ITEMS.map((item, index) => (
          <div key={item.id} className="flex flex-col gap-3">
            <Message from="user" data-rail-message={index}>
              <Bubble>{item.user}</Bubble>
            </Message>
            {item.assistant ? <Message from="assistant">{item.assistant}</Message> : null}
          </div>
        ))}
      </MessageScroller>
      <MessageRail
        label="Conversation message minimap"
        items={RAIL_ITEMS}
        activeIndex={activeIndex}
        previewIndex={previewIndex}
        onPreviewIndexChange={setPreviewIndex}
        onJump={(item, index) => {
          setActiveIndex(RAIL_ITEMS.indexOf(item));
          jumpToMessage(index);
        }}
      />
    </div>
  );
};
