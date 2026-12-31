"use client";

import { useState } from "react";
import { Bubble } from "../Bubble/Bubble";
import { Chat } from "../Chat/Chat";
import { Message } from "../Message/Message";
import { MessageScroller } from "../MessageScroller/MessageScroller";
import { PromptInput } from "../PromptInput/PromptInput";
import { ComposerLane } from "./ComposerLane";

const LINES = [
  "Turn the release notes into three bullets.",
  "First: ship to the internal team.",
  "Second: watch errors for a day before widening.",
  "Third: tell all users next week.",
];

export const OverlayComposer = () => {
  const [value, setValue] = useState("");
  const [sent, setSent] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Chat
        className="h-72 w-full overflow-hidden rounded-lg border border-border-default bg-surface-page"
        composerPlacement="overlay"
        composer={
          <ComposerLane className="mx-auto w-full max-w-sm">
            <PromptInput
              label="Message"
              placeholder="Keep typing…"
              value={value}
              onValueChange={setValue}
              onSubmit={() => {
                setSent(value.trim() || "empty message");
                setValue("");
              }}
            />
          </ComposerLane>
        }
      >
        <MessageScroller label="Conversation" stickToBottom className="min-h-0 flex-1">
          {LINES.map((line, index) => (
            <Message key={line} from={index % 2 === 0 ? "user" : "assistant"}>
              {index % 2 === 0 ? <Bubble>{line}</Bubble> : line}
            </Message>
          ))}
        </MessageScroller>
      </Chat>
      <p role="status" className="text-body-sm text-content-secondary">
        {sent
          ? `Sent: ${sent}`
          : "The lane is transparent above the shell; only the shell and bottom strip cover content."}
      </p>
    </div>
  );
};
