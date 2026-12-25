"use client";

import { Button } from "../Button/Button";
import { ChatMessage } from "./ChatMessage";

export const Senders = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <ChatMessage from="user">What is the strongest angle for Wrenfield?</ChatMessage>
    <ChatMessage from="assistant">Battery life is the strongest angle.</ChatMessage>
    <ChatMessage from="system">Conversation started · 10:42</ChatMessage>
  </div>
);

export const Actions = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <ChatMessage
      from="assistant"
      label="Assistant answer"
      actions={
        <>
          <Button variant="text" size="xs">
            Copy
          </Button>
          <Button variant="text" size="xs">
            Retry
          </Button>
          <Button variant="text" size="xs">
            Good
          </Button>
        </>
      }
    >
      Battery life is the strongest angle. I drafted three ads around it.
    </ChatMessage>
  </div>
);

export const ErrorRetry = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <ChatMessage from="assistant" state="error" onRetry={() => {}}>
      Battery life is the strongest angle.
    </ChatMessage>
  </div>
);
