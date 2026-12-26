"use client";

import { Bubble } from "../Bubble/Bubble";
import { Button } from "../Button/Button";
import { Message } from "./Message";

export const Senders = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Message from="user">
      <Bubble>What is the strongest angle for Wrenfield?</Bubble>
    </Message>
    <Message from="assistant">Battery life is the strongest angle.</Message>
    <Message from="system">Conversation started · 10:42</Message>
  </div>
);

export const Actions = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Message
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
    </Message>
  </div>
);

export const ErrorRetry = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Message from="assistant" state="error" onRetry={() => {}}>
      Battery life is the strongest angle.
    </Message>
  </div>
);
