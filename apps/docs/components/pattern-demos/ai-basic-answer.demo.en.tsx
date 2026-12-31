"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { IconButton } from "@bdesign-react/IconButton";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Sources } from "@bdesign-react/Sources";
import { Tooltip, TooltipContent, TooltipTrigger } from "@bdesign-react/Tooltip";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";
import { CopyButton } from "@/components/copy-button";

function RetryIcon() {
  return (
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
}

export const BasicAnswer = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [answerKey, setAnswerKey] = useState(0);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const streaming = step === 2 && !controller.reducedMotion;

  useEffect(() => {
    setAnswerKey(0);
  }, [controller.run]);

  const retryAnswer = () => {
    setAnswerKey((value) => value + 1);
  };

  return (
    <ScenarioStage slug="basic-answer" title="Basic answer" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <ComposerLane>
              <PromptInput
                label="Message"
                placeholder="Ask a follow-up…"
                submitLabel="Send"
                stopLabel="Stop generating"
                value={value}
                onValueChange={setValue}
                onSubmit={() => setValue("")}
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="Basic answer conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>How long is the refund window for annual plans?</Bubble>
            </Message>
            {step >= 1 ? (
              <Message
                from="assistant"
                actions={
                  <div className="-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0">
                    <CopyButton iconOnly text={ANSWER_PLAIN} ariaLabel="Copy answer" />
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <IconButton
                            label="Retry"
                            variant="ghost"
                            size="sm"
                            className="size-7"
                            onClick={retryAnswer}
                          />
                        }
                      >
                        <RetryIcon />
                      </TooltipTrigger>
                      <TooltipContent>Retry</TooltipContent>
                    </Tooltip>
                  </div>
                }
              >
                <div className="flex w-full flex-col gap-2">
                  <Trace
                    title={
                      finished
                        ? "Answered"
                        : step >= 2
                          ? "Answering…"
                          : "Thinking about your question…"
                    }
                    status={finished ? "done" : "running"}
                  />
                  {step >= 2 ? (
                    <Markdown key={answerKey} citations={CITATIONS} streaming={streaming} flash>
                      {finished ? ANSWER_FULL : ANSWER_LEAD}
                    </Markdown>
                  ) : null}
                  {finished ? (
                    <Sources
                      heading="Sources"
                      summary="1 source"
                      label="Cited sources"
                      items={[
                        {
                          id: "wrenfield",
                          title: "Refund policy for annual plans",
                          domain: "wrenfield.com",
                          href: "https://wrenfield.com/refund-policy",
                        },
                      ]}
                    />
                  ) : null}
                </div>
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TRANSITIONS = [{ delay: 500 }, { delay: 900 }, { delay: 800 }];

const ANSWER_BODY =
  "Annual plans can be refunded within **14\u00a0days** of purchase[1][source-1].";
const ANSWER_LEAD = [ANSWER_BODY, "", "[source-1]: citation:source-1"].join("\n");
const ANSWER_FULL = [
  ANSWER_BODY,
  "",
  "After the 14-day window, the plan renews monthly and you can cancel at any time.",
  "",
  "[source-1]: citation:source-1",
].join("\n");
const ANSWER_PLAIN =
  "Annual plans can be refunded within 14\u00a0days of purchase. After the 14-day window, the plan renews monthly and you can cancel at any time.";

const CITATIONS = {
  "source-1": {
    label: "Source 1: wrenfield.com",
    domain: "wrenfield.com",
    title: "Refund policy for annual plans",
  },
};
