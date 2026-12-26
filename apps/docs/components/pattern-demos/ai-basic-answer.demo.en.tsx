"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { IconButton } from "@bdesign-react/IconButton";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Sources } from "@bdesign-react/Sources";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

function CopyIcon() {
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
      <rect x="5.5" y="5.5" width="7" height="8" rx="1.5" />
      <path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5" />
    </svg>
  );
}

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
  const [copied, setCopied] = useState(false);
  const [answerKey, setAnswerKey] = useState(0);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const streaming = step === 2 && !controller.reducedMotion;

  useEffect(() => {
    setCopied(false);
    setAnswerKey(0);
  }, [controller.run]);

  const copyAnswer = async () => {
    try {
      await navigator.clipboard.writeText(ANSWER_PLAIN);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const retryAnswer = () => {
    setCopied(false);
    setAnswerKey((value) => value + 1);
  };

  return (
    <ScenarioStage slug="basic-answer" title="Basic answer" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <div className="bg-surface-default px-2 pb-2 pt-3">
              <PromptInput
                label="Message"
                placeholder="Ask a follow-up…"
                submitLabel="Send"
                stopLabel="Stop generating"
                value={value}
                onValueChange={setValue}
                onSubmit={() => setValue("")}
              />
            </div>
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
                  <>
                    <IconButton
                      label={copied ? "Copied" : "Copy answer"}
                      variant="ghost"
                      size="sm"
                      className="size-7"
                      onClick={copyAnswer}
                    >
                      <CopyIcon />
                    </IconButton>
                    <IconButton
                      label="Retry"
                      variant="ghost"
                      size="sm"
                      className="size-7"
                      onClick={retryAnswer}
                    >
                      <RetryIcon />
                    </IconButton>
                  </>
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
                    <Markdown
                      key={answerKey}
                      citations={CITATIONS}
                      streaming={streaming}
                      flash
                      caret={false}
                    >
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
