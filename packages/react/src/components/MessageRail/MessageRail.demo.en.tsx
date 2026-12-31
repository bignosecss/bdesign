"use client";

import { useEffect, useRef, useState } from "react";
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

function topInsetFor(region: HTMLElement, column: HTMLElement) {
  const scroll = Number.parseFloat(getComputedStyle(region).paddingTop) || 0;
  const columnPadding = Number.parseFloat(getComputedStyle(column).paddingTop) || 0;
  return Math.max(0, scroll) + Math.max(0, columnPadding);
}

export const ConversationRail = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const jumpToMessage = (index: number) => {
    const root = listRef.current;
    const region = root?.querySelector<HTMLElement>('[role="region"]');
    const column = root?.querySelector<HTMLElement>("[data-rail-column]");
    const target = root?.querySelector<HTMLElement>(`[data-rail-message="${index}"]`);
    if (!root || !region || !column || !target) return;

    const top =
      target.getBoundingClientRect().top -
      region.getBoundingClientRect().top +
      region.scrollTop -
      topInsetFor(region, column);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    region.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  useEffect(() => {
    const root = listRef.current;
    const region = root?.querySelector<HTMLElement>('[role="region"]');
    const column = root?.querySelector<HTMLElement>("[data-rail-column]");
    if (!root || !region || !column) return;
    const anchors = Array.from(root.querySelectorAll<HTMLElement>("[data-rail-message]"));
    if (anchors.length === 0) return;
    const update = () => {
      const inset = topInsetFor(region, column);
      const regionTop = region.getBoundingClientRect().top;
      const remaining = region.scrollHeight - region.scrollTop - region.clientHeight;
      if (remaining <= 40) {
        setActiveIndex(anchors.length - 1);
        return;
      }
      let next = 0;
      anchors.forEach((anchor, anchorIndex) => {
        if (anchor.getBoundingClientRect().top <= regionTop + inset) next = anchorIndex;
      });
      setActiveIndex(next);
    };
    region.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(region);
    update();
    return () => {
      region.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, []);

  return (
    <div className="relative h-72 w-full max-w-md">
      <MessageScroller ref={listRef} label="Demo conversation" className="h-full rounded-lg">
        <div
          data-rail-column=""
          className="flex flex-col gap-3 ps-2 pe-2 pointer-fine:ps-12 pointer-fine:sm:pe-12"
        >
          {RAIL_ITEMS.map((item, index) => (
            <div key={item.id} className="flex flex-col gap-3">
              <Message from="user" data-rail-message={index}>
                <Bubble>{item.user}</Bubble>
              </Message>
              {item.assistant ? <Message from="assistant">{item.assistant}</Message> : null}
            </div>
          ))}
        </div>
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
