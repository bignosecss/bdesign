"use client";

import { Bubble } from "../Bubble/Bubble";
import { IconButton } from "../IconButton/IconButton";
import { Message } from "./Message";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../Tooltip/Tooltip";

export const Senders = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Message from="user">
      <Bubble>What is the strongest angle for Wrenfield?</Bubble>
    </Message>
    <Message from="assistant">Battery life is the strongest angle.</Message>
    <Message from="system">Conversation started · 10:42</Message>
  </div>
);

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

export const Actions = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Message
      from="assistant"
      label="Assistant answer"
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
  </div>
);

export const ErrorRetry = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Message from="assistant" state="error" onRetry={() => {}}>
      Battery life is the strongest angle.
    </Message>
  </div>
);
