"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import { ChatComposer } from "../ChatComposer/ChatComposer";
import { ChatMessage } from "../ChatMessage/ChatMessage";
import { ChatMessageList } from "../ChatMessageList/ChatMessageList";
import { Chat } from "./Chat";

export const Conversation = () => {
  const [value, setValue] = useState("Summarize the battery research");

  return (
    <Chat className="w-full max-w-md">
      <ChatMessageList label="Conversation" className="h-64">
        <ChatMessage from="user">What is the strongest angle for Wrenfield?</ChatMessage>
        <ChatMessage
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
        </ChatMessage>
        <ChatMessage from="assistant" state="streaming">
          Prompt volumes exceed 5,000 a week
        </ChatMessage>
      </ChatMessageList>
      <ChatComposer
        label="Message"
        value={value}
        onValueChange={setValue}
        onSubmit={() => setValue("")}
      />
    </Chat>
  );
};
