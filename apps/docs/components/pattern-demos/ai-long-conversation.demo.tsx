"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageRail, type MessageRailItem } from "@bdesign-react/MessageRail";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useRef, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";
import { jumpToRailTarget, transcriptTopInset } from "@/lib/rail-scroll";

export const LongConversation = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [activeOverride, setActiveOverride] = useState<number | null>(null);
  const [jumpTick, setJumpTick] = useState(0);
  const pendingJumpRef = useRef<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const step = controller.step;
  const latestUserIndex = Math.min(Math.floor(step / 2), RAIL_ITEMS.length - 1);
  const activeIndex = activeOverride ?? latestUserIndex;

  useEffect(() => {
    setActiveOverride(null);
  }, [controller.run]);

  const jumpToMessage = (index: number) => {
    const root = listRef.current;
    const region = root?.querySelector<HTMLElement>('[role="region"]');
    const column = root?.querySelector<HTMLElement>("[data-transcript-column]");
    const target = root?.querySelector<HTMLElement>(`[data-rail-message="${index}"]`);
    if (!region || !column || !target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    jumpToRailTarget(
      region,
      target,
      transcriptTopInset(region, column),
      reduced ? "auto" : "smooth",
    );
  };

  // Runs after MessageScroller's stick-to-bottom effect on the jump render, so
  // the scroll lands on the target and its own scroll handler stops sticking.
  useEffect(() => {
    const index = pendingJumpRef.current;
    if (index === null) return;
    pendingJumpRef.current = null;
    jumpToMessage(index);
  }, [jumpTick]);

  return (
    <ScenarioStage slug="long-conversation" title="长对话导航" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <ComposerLane rail railEnd>
              <PromptInput
                label="消息"
                placeholder="继续提问…"
                submitLabel="发送"
                stopLabel="停止生成"
                value={value}
                onValueChange={setValue}
                onSubmit={() => setValue("")}
              />
            </ComposerLane>
          }
        >
          <div className="relative min-h-0 flex-1">
            <MessageScroller
              ref={listRef}
              label="对话消息"
              stickToBottom
              jumpLabel="跳到最新"
              className="h-full"
            >
              <div
                data-transcript-column=""
                className="flex flex-col gap-3 ps-2 pe-2 pointer-fine:ps-12 pointer-fine:sm:pe-12"
              >
                {RAIL_ITEMS.map((item, index) => {
                  const streaming = !controller.reducedMotion && step === index * 2 + 1;
                  const trace = RAIL_TRACES[index];
                  return (
                    <div key={item.id} data-rail-message={index} className="flex flex-col gap-3">
                      {step >= index * 2 ? (
                        <Message from="user" label="用户消息">
                          <Bubble>{item.user}</Bubble>
                        </Message>
                      ) : null}
                      {step >= index * 2 + 1 && item.assistant ? (
                        <Message from="assistant" label="助手消息">
                          <div className="flex w-full flex-col gap-2">
                            <Trace
                              title={
                                streaming
                                  ? (trace?.running ?? "正在思考…")
                                  : (trace?.done ?? "已回答")
                              }
                              status={streaming ? "running" : "done"}
                            />
                            <Markdown flash streaming={streaming}>
                              {item.assistant}
                            </Markdown>
                          </div>
                        </Message>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </MessageScroller>
            <MessageRail
              label="对话消息轨道"
              items={RAIL_ITEMS}
              activeIndex={activeIndex}
              previewIndex={previewIndex}
              onPreviewIndexChange={setPreviewIndex}
              onJump={(_item, index) => {
                setActiveOverride(index);
                pendingJumpRef.current = index;
                setJumpTick((tick) => tick + 1);
              }}
            />
          </div>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TRANSITIONS = [
  { delay: 500 },
  { delay: 650 },
  { delay: 550 },
  { delay: 650 },
  { delay: 550 },
  { delay: 650 },
  { delay: 650 },
  { delay: 600 },
];

const RAIL_ITEMS: MessageRailItem[] = [
  {
    id: "research",
    user: "能帮我梳理一下 Wrenfield 的电池研究吗？",
    assistant:
      "我整理了被引用最多的 25 个视频，并按搜索意图分组。\n\n大多数是围绕续航和寒冷天气的信息型问题；商业型问题更少，但意向更明确。",
  },
  {
    id: "angle",
    user: "哪个角度最有说服力？",
    assistant:
      "寒冷天气下的续航。大约 40% 的买家问题都围绕它。\n\n每个来源对原理的说法都一致，所以一篇解释就能覆盖整个意图。",
  },
  {
    id: "drafts",
    user: "把它变成三个文章选题。",
    assistant:
      "根据这些研究可以写三个选题：\n\n1. 寒冷天气续航。\n2. 真实充电时长。\n3. 悄悄耗电的五个习惯。",
  },
  {
    id: "outline",
    user: "先写寒冷天气那篇的大纲。",
    assistant:
      "大纲包含原理、数据和一份简短的购买清单。\n\n每一节先提出它回答的买家问题，再引用结论背后的来源。",
  },
];

const RAIL_TRACES = [
  { running: "正在梳理电池研究…", done: "整理了 25 个被引用视频" },
  { running: "正在比较最有说服力的角度…", done: "比较了来源说法" },
  { running: "正在起草三个文章选题…", done: "起草了三个文章选题" },
  { running: "正在列出寒冷天气文章大纲…", done: "列出了寒冷天气文章大纲" },
] as const;
