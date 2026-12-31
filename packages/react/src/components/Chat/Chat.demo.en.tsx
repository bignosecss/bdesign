"use client";

import { useState } from "react";
import { Bubble } from "../Bubble/Bubble";
import { IconButton } from "../IconButton/IconButton";
import { PromptInput } from "../PromptInput/PromptInput";
import { ComposerLane } from "../ComposerLane/ComposerLane";
import { Message } from "../Message/Message";
import { MessageScroller } from "../MessageScroller/MessageScroller";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../Tooltip/Tooltip";
import { Chat } from "./Chat";

const CopyIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" className="size-4">
    <rect x="5.5" y="5.5" width="7" height="8" rx="1.5" strokeWidth="1.25" />
    <path
      d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
  </svg>
);

const RetryIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4"
  >
    <path d="M13 8a5 5 0 1 1-1.5-3.5" />
    <path d="M13 2.5V5h-2.5" />
  </svg>
);

const GoodIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4"
  >
    <path d="M5.5 7v6H3V7h2.5ZM5.5 7l2.4-4.4a1.2 1.2 0 0 1 2.2.9L9.6 6h3a1.2 1.2 0 0 1 1.17 1.5l-.9 4A1.2 1.2 0 0 1 11.7 13H5.5" />
  </svg>
);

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
            <TooltipProvider>
              <div className="-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <IconButton
                        label="Copy"
                        variant="ghost"
                        size="sm"
                        className="size-7 pointer-coarse:size-11"
                      />
                    }
                  >
                    <CopyIcon />
                  </TooltipTrigger>
                  <TooltipContent>Copy</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <IconButton
                        label="Retry"
                        variant="ghost"
                        size="sm"
                        className="size-7 pointer-coarse:size-11"
                      />
                    }
                  >
                    <RetryIcon />
                  </TooltipTrigger>
                  <TooltipContent>Retry</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <IconButton
                        label="Good"
                        variant="ghost"
                        size="sm"
                        className="size-7 pointer-coarse:size-11"
                      />
                    }
                  >
                    <GoodIcon />
                  </TooltipTrigger>
                  <TooltipContent>Good</TooltipContent>
                </Tooltip>
              </div>
            </TooltipProvider>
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
        <ComposerLane>
          <PromptInput
            label="Message"
            value={value}
            onValueChange={setValue}
            onSubmit={() => setValue("")}
          />
        </ComposerLane>
      }
    >
      <MessageScroller label="Conversation" stickToBottom className="min-h-0 flex-1">
        <Message from="user">
          <Bubble>What is the strongest angle for Wrenfield?</Bubble>
        </Message>
        <Message
          from="assistant"
          actions={
            <TooltipProvider>
              <div className="-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <IconButton
                        label="Copy"
                        variant="ghost"
                        size="sm"
                        className="size-7 pointer-coarse:size-11"
                      />
                    }
                  >
                    <CopyIcon />
                  </TooltipTrigger>
                  <TooltipContent>Copy</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <IconButton
                        label="Retry"
                        variant="ghost"
                        size="sm"
                        className="size-7 pointer-coarse:size-11"
                      />
                    }
                  >
                    <RetryIcon />
                  </TooltipTrigger>
                  <TooltipContent>Retry</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <IconButton
                        label="Good"
                        variant="ghost"
                        size="sm"
                        className="size-7 pointer-coarse:size-11"
                      />
                    }
                  >
                    <GoodIcon />
                  </TooltipTrigger>
                  <TooltipContent>Good</TooltipContent>
                </Tooltip>
              </div>
            </TooltipProvider>
          }
        >
          Battery life is the strongest angle. I drafted three ads around it.
        </Message>
        <Message from="assistant" state="streaming">
          Prompt volumes exceed 5,000 a week
        </Message>
      </MessageScroller>
    </Chat>
  );
};
