"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Suggestion, type SuggestionItem } from "@bdesign-react/Suggestion";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const ITEMS: SuggestionItem[] = [
  {
    id: "deploy",
    label: "为什么结账部署这么慢？",
    prompt: "为什么结账部署这么慢？",
  },
  {
    id: "tests",
    label: "运行同步测试并总结失败项。",
    prompt: "运行同步测试并总结失败项。",
  },
  {
    id: "email",
    label: "根据 brief 起草发布邮件。",
    prompt: "根据 brief 起草发布邮件。",
  },
];

const ANSWERS: Record<string, string> = {
  deploy: "14:05 的部署从头重建了结账缓存，把 `p95` 从 2.1 s 推到 6.8 s。",
  tests: "加上重试保护后同步测试全部通过，还有一条后续消息在队列中。",
  email: "**主题：** 寒冷天气下的电池续航说明\n\n开头给出续航结果和 20% 发布折扣。",
};

const TRANSITIONS = [{ delay: 1000 }, { delay: 1500 }, { delay: 1600 }];

export const SuggestionPrompts = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState<string | null>(null);
  const step = controller.step;
  const manual = pickedId !== null || customPrompt !== null;
  const activeId = pickedId ?? (step >= 1 ? "deploy" : null);
  const activeItem = ITEMS.find((item) => item.id === activeId);
  const promptText = customPrompt ?? (activeItem ? (activeItem.prompt ?? activeItem.label) : "");
  const answer = customPrompt
    ? "这是脚本化演示，请选择一个建议提示查看完整回答。"
    : activeId
      ? (ANSWERS[activeId] ?? ANSWERS.deploy ?? "")
      : "";
  const showConversation = manual || step >= 1;
  const running = !manual && step === 1;
  const answered = manual || step >= 2;
  const streaming = !manual && step === 2 && !controller.reducedMotion;

  useEffect(() => {
    setPickedId(null);
    setCustomPrompt(null);
    setValue("");
  }, [controller.run]);

  const pick = (item: SuggestionItem) => {
    setPickedId(item.id);
    setCustomPrompt(null);
  };

  const submit = () => {
    const text = value.trim();
    if (!text) return;
    setCustomPrompt(text);
    setPickedId(null);
    setValue("");
  };

  return (
    <ScenarioStage slug="suggestion" title="建议" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <ComposerLane>
              <PromptInput
                label="消息"
                placeholder="问点什么…"
                submitLabel="发送"
                stopLabel="停止生成"
                value={value}
                onValueChange={setValue}
                onSubmit={submit}
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="建议对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            {showConversation ? (
              <>
                <Message from="user">
                  <Bubble>{promptText}</Bubble>
                </Message>
                <Message from="assistant" label="助手回答">
                  <div className="flex w-full flex-col gap-2">
                    <Trace
                      title={running ? "正在思考你的提示…" : "已回答"}
                      status={running ? "running" : "done"}
                    />
                    {answered ? (
                      <Markdown streaming={streaming} caret={false}>
                        {answer}
                      </Markdown>
                    ) : null}
                  </div>
                </Message>
              </>
            ) : (
              <div className="flex flex-col gap-3 px-2 py-4">
                <div className="flex flex-col gap-1">
                  <p className="text-label-md text-content-primary">从哪里开始？</p>
                  <p className="text-body-sm text-content-secondary">
                    选择一条建议，直接填入并发送。
                  </p>
                </div>
                <Suggestion label="建议提示词" items={ITEMS} onSelect={pick} disabled={running} />
              </div>
            )}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};
