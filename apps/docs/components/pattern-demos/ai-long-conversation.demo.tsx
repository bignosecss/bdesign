"use client";

import { Chat } from "@bdesign-react/Chat";
import { Message } from "@bdesign-react/Message";
import { MessageRail, type MessageRailItem } from "@bdesign-react/MessageRail";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { useEffect, useRef, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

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
    const target = root?.querySelector<HTMLElement>(`[data-rail-message="${index}"]`);
    if (!region || !target) return;
    const top =
      target.getBoundingClientRect().top -
      region.getBoundingClientRect().top +
      region.scrollTop -
      8;
    region.scrollTo({ top, behavior: "auto" });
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
        <Chat className="min-h-0 flex-1">
          <div className="relative min-h-0 flex-1">
            <MessageScroller
              ref={listRef}
              label="对话消息"
              stickToBottom
              jumpLabel="跳到最新"
              className="h-full rounded-lg bg-surface-default ps-14 sm:ps-20"
            >
              {RAIL_ITEMS.map((item, index) => (
                <div key={item.id} data-rail-message={index} className="flex flex-col gap-3">
                  {step >= index * 2 ? (
                    <Message from="user" label="用户消息">
                      {item.user}
                    </Message>
                  ) : null}
                  {step >= index * 2 + 1 && item.assistant ? (
                    <Message from="assistant" label="助手消息">
                      {item.assistant}
                    </Message>
                  ) : null}
                </div>
              ))}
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
          <PromptInput
            label="消息"
            placeholder="继续提问…"
            submitLabel="发送"
            stopLabel="停止生成"
            value={value}
            onValueChange={setValue}
            onSubmit={() => setValue("")}
          />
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
];

const RAIL_ITEMS: MessageRailItem[] = [
  {
    id: "research",
    user: "能帮我梳理一下 Wrenfield 的电池研究吗？",
    assistant: "我整理了被引用最多的 25 个视频，并按搜索意图分组。",
  },
  {
    id: "angle",
    user: "哪个角度最有说服力？",
    assistant: "寒冷天气下的续航。大约 40% 的买家问题都围绕它。",
  },
  {
    id: "drafts",
    user: "把它变成三个文章选题。",
    assistant: "1. 寒冷天气续航。2. 真实充电时长。3. 悄悄耗电的五个习惯。",
  },
  {
    id: "outline",
    user: "先写寒冷天气那篇的大纲。",
    assistant: "大纲包含原理、数据和一份简短的购买清单。",
  },
];
