"use client";

import { Bubble } from "../Bubble/Bubble";
import { Message } from "../Message/Message";
import { MessageScroller } from "./MessageScroller";

export const StickToBottom = () => (
  <MessageScroller
    label="Conversation messages"
    stickToBottom
    className="h-56 w-full max-w-md rounded-lg border border-border-default bg-surface-default"
  >
    {[
      "I pulled the top 25 videos cited for this topic.",
      "Three of them are from the same channel.",
      "Draft 1: Do e-bike batteries lose range in cold weather?",
      "Draft 2: How long should a charge really last?",
      "Draft 3: Five habits that quietly drain your battery.",
      "I grouped them by search intent.",
      "Informational queries dominate the set.",
      "Commercial queries are a smaller but warmer segment.",
    ].map((line, index) => (
      <Message key={line} from={index % 3 === 0 ? "user" : "assistant"}>
        {index % 3 === 0 ? <Bubble>{line}</Bubble> : line}
      </Message>
    ))}
  </MessageScroller>
);
