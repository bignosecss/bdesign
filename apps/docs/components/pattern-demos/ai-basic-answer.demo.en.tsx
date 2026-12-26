"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Button } from "@bdesign-react/Button";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Sources } from "@bdesign-react/Sources";
import { StatusIndicator } from "@bdesign-react/StatusIndicator";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

export const BasicAnswer = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [copied, setCopied] = useState(false);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const streaming = step === 2 && !controller.reducedMotion;

  useEffect(() => {
    setCopied(false);
  }, [controller.run]);

  const copyAnswer = async () => {
    try {
      await navigator.clipboard.writeText(ANSWER_PLAIN);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <ScenarioStage slug="basic-answer" title="Basic answer" controller={controller}>
      <StageSurface>
        <Chat className="min-h-0 flex-1">
          <MessageScroller
            label="Basic answer conversation"
            className="min-h-0 flex-1 rounded-lg bg-surface-default"
          >
            <Message from="user">
              <Bubble>How long is the refund window for annual plans?</Bubble>
            </Message>
            {step >= 1 ? (
              <Message
                from="assistant"
                actions={
                  <Button variant="text" size="xs" onClick={copyAnswer}>
                    {copied ? "Copied" : "Copy answer"}
                  </Button>
                }
              >
                <div className="flex w-full flex-col gap-3">
                  <StatusIndicator
                    variant={step >= 2 ? "phase" : "shimmer"}
                    label={
                      finished
                        ? "Answered"
                        : step >= 2
                          ? "Answering…"
                          : "Thinking about your question…"
                    }
                    state={finished ? "done" : "working"}
                  />
                  {step >= 2 ? (
                    <Markdown citations={CITATIONS} streaming={streaming} flash>
                      {finished ? ANSWER_FULL : ANSWER_LEAD}
                    </Markdown>
                  ) : null}
                  {finished ? (
                    <Sources
                      heading="Sources"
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
          <PromptInput
            label="Message"
            placeholder="Ask a follow-up…"
            submitLabel="Send"
            stopLabel="Stop generating"
            value={value}
            onValueChange={setValue}
            onSubmit={() => setValue("")}
          />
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
