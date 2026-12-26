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
    <ScenarioStage slug="basic-answer" title="基础回答" controller={controller}>
      <StageSurface>
        <Chat className="min-h-0 flex-1">
          <MessageScroller
            label="基础回答对话"
            className="min-h-0 flex-1 rounded-lg bg-surface-default"
          >
            <Message from="user" label="用户消息">
              <Bubble>年度套餐的退款期限是多久？</Bubble>
            </Message>
            {step >= 1 ? (
              <Message
                from="assistant"
                label="助手回答"
                actions={
                  <Button variant="text" size="xs" onClick={copyAnswer}>
                    {copied ? "已复制" : "复制回答"}
                  </Button>
                }
              >
                <div className="flex w-full flex-col gap-3">
                  <StatusIndicator
                    variant={step >= 2 ? "phase" : "shimmer"}
                    label={finished ? "已回答" : step >= 2 ? "正在回答…" : "正在思考你的问题…"}
                    state={finished ? "done" : "working"}
                  />
                  {step >= 2 ? (
                    <Markdown
                      citations={CITATIONS}
                      streaming={streaming}
                      flash
                      codeLabels={{
                        copy: "复制",
                        copied: "已复制",
                        failed: "复制失败",
                        ariaLabel: "复制代码",
                      }}
                    >
                      {finished ? ANSWER_FULL : ANSWER_LEAD}
                    </Markdown>
                  ) : null}
                  {finished ? (
                    <Sources
                      heading="来源"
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
