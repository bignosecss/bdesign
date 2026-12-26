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
    <ScenarioStage slug="basic-answer" title="基础回答" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <div className="bg-surface-default px-2 pb-2 pt-3">
              <PromptInput
                label="消息"
                placeholder="继续提问…"
                submitLabel="发送"
                stopLabel="停止生成"
                keyboardHint="按 Enter 发送，Shift+Enter 换行。"
                value={value}
                onValueChange={setValue}
                onSubmit={() => setValue("")}
              />
            </div>
          }
        >
          <MessageScroller
            label="基础回答对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user" label="用户消息">
              <Bubble>年度套餐的退款期限是多久？</Bubble>
            </Message>
            {step >= 1 ? (
              <Message
                from="assistant"
                label="助手回答"
                actions={
                  <>
                    <IconButton
                      label={copied ? "已复制" : "复制回答"}
                      variant="ghost"
                      size="sm"
                      className="size-7"
                      onClick={copyAnswer}
                    >
                      <CopyIcon />
                    </IconButton>
                    <IconButton
                      label="重试"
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
                    title={finished ? "已回答" : step >= 2 ? "正在回答…" : "正在思考你的问题…"}
                    status={finished ? "done" : "running"}
                  />
                  {step >= 2 ? (
                    <Markdown
                      key={answerKey}
                      citations={CITATIONS}
                      streaming={streaming}
                      flash
                      codeLabels={{
                        copy: "复制代码",
                        copied: "已复制",
                        failed: "复制失败",
                        ariaLabel: "复制代码",
                      }}
                      caret={false}
                    >
                      {finished ? ANSWER_FULL : ANSWER_LEAD}
                    </Markdown>
                  ) : null}
                  {finished ? (
                    <Sources
                      heading="来源"
                      summary="1 个来源"
                      label="引用来源"
                      items={[
                        {
                          id: "wrenfield",
                          title: "年度套餐退款政策",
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

const ANSWER_BODY = "年度套餐可在购买后 **14\u00a0天**内退款[1][source-1]。";
const ANSWER_LEAD = [ANSWER_BODY, "", "[source-1]: citation:source-1"].join("\n");
const ANSWER_FULL = [
  ANSWER_BODY,
  "",
  "14\u00a0天后套餐按月续订，你可以随时取消。",
  "",
  "[source-1]: citation:source-1",
].join("\n");
const ANSWER_PLAIN =
  "年度套餐可在购买后 14\u00a0天内退款。14\u00a0天后套餐按月续订，你可以随时取消。";

const CITATIONS = {
  "source-1": {
    label: "来源 1：wrenfield.com",
    domain: "wrenfield.com",
    title: "年度套餐退款政策",
  },
};
