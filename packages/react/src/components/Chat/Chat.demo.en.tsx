"use client";

import { useState } from "react";
import { Bubble } from "../Bubble/Bubble";
import { Button } from "../Button/Button";
import { PromptInput } from "../PromptInput/PromptInput";
import { Message } from "../Message/Message";
import { MessageScroller } from "../MessageScroller/MessageScroller";
import { Chat } from "./Chat";

export const Conversation = () => {
  const [value, setValue] = useState("Summarize the battery research");

  return (
    <Chat className="w-full max-w-md">
      <MessageScroller label="Conversation" className="h-64">
        <Message from="user">
          <Bubble>What is the strongest angle for Wrenfield?</Bubble>
        </Message>
        <Message
          from="assistant"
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
        <Message from="assistant" state="streaming">
          Prompt volumes exceed 5,000 a week
        </Message>
      </MessageScroller>
      <PromptInput
        label="Message"
        value={value}
        onValueChange={setValue}
        onSubmit={() => setValue("")}
      />
    </Chat>
  );
};
