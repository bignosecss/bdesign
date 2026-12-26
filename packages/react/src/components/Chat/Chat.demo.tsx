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

export const ConversationOverlay = () => {
  const [value, setValue] = useState("");

  return (
    <Chat
      className="h-72 w-full max-w-md"
      composerPlacement="overlay"
      composer={
        <PromptInput
          label="消息"
          value={value}
          onValueChange={setValue}
          onSubmit={() => setValue("")}
        />
      }
    >
      <MessageScroller label="对话" stickToBottom className="min-h-0 flex-1">
        <Message from="user">
          <Bubble>Wrenfield 最有力的宣传角度是什么？</Bubble>
        </Message>
        <Message
          from="assistant"
          actions={
            <>
              <Button variant="text" size="xs">
                复制
              </Button>
              <Button variant="text" size="xs">
                重试
              </Button>
              <Button variant="text" size="xs">
                不错
              </Button>
            </>
          }
        >
          电池续航是最有力的角度。我围绕它起草了三条广告。
        </Message>
        <Message from="assistant" state="streaming">
          每周提示量超过 5,000 次
        </Message>
      </MessageScroller>
    </Chat>
  );
};
