"use client";

import { ArtifactPanel, type ArtifactPanelHandle } from "@bdesign-react/ArtifactPanel";
import { Bubble } from "@bdesign-react/Bubble";
import { Button } from "@bdesign-react/Button";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Text } from "@bdesign-react/Text";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { WorkLog } from "@bdesign-react/WorkLog";
import { useEffect, useRef, useState } from "react";
import { ScenarioStage, useScriptedScenario } from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

export const LongTaskWithArtifact = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const panelRef = useRef<ArtifactPanelHandle>(null);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const doneCount = finished ? TOTAL_STEPS : Math.max(0, step - 1);
  const items: ToolTimelineItem[] = STEP_TITLES.map((titles, index) => {
    const status: NonNullable<ToolTimelineItem["status"]> =
      index < doneCount ? "done" : step >= 1 && index === doneCount ? "running" : "queued";
    return { id: STEP_IDS[index] ?? `step-${index}`, title: titles[status], status };
  });

  useEffect(() => {
    setOpen(false);
  }, [controller.run]);

  useEffect(() => {
    if (!finished) return;
    if (panelRef.current) panelRef.current.requestOpen(true, { focus: false });
    else setOpen(true);
  }, [finished]);

  const heading = finished ? "3 步完成" : `已运行 ${Math.min(Math.max(step, 1), TOTAL_STEPS)} 秒`;

  return (
    <ScenarioStage slug="long-task" title="长任务与产物" controller={controller}>
      <ArtifactPanel
        ref={panelRef}
        open={open}
        onOpenChange={setOpen}
        label="清单产物"
        mode="push"
        className="h-[34rem] w-full min-w-0 rounded-none border-0 sm:h-[36rem]"
        panel={<ArtifactPreview />}
      >
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <ComposerLane>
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
          <div className="flex shrink-0 justify-end px-2 pt-2">
            <Button
              type="button"
              variant="outlined"
              size="sm"
              onClick={() => panelRef.current?.requestOpen(!open, { focus: true })}
            >
              {open ? "关闭面板" : "打开产物"}
            </Button>
          </div>
          <MessageScroller
            label="任务对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user" label="用户消息">
              <Bubble>把我的发布笔记整理成一份清单文档。</Bubble>
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="任务进度">
                <WorkLog
                  status={finished ? "done" : "running"}
                  title={heading}
                  announcement={finished ? "任务完成" : "正在处理任务"}
                  className="max-w-md"
                >
                  <ToolTimeline label="任务步骤" items={items} />
                </WorkLog>
              </Message>
            ) : null}
            {finished ? (
              <Message from="assistant" label="助手消息">
                <Markdown flash>{"**发布清单**已在产物面板中准备好。"}</Markdown>
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </ArtifactPanel>
    </ScenarioStage>
  );
};

const TOTAL_STEPS = 3;
const TRANSITIONS = [{ delay: 600 }, { delay: 800 }, { delay: 800 }, { delay: 800 }];
const STEP_IDS = ["notes", "draft", "format"];
const STEP_TITLES = [
  { queued: "读取来源笔记", running: "正在读取来源笔记", done: "已读取来源笔记" },
  { queued: "起草清单条目", running: "正在起草清单条目", done: "已起草清单条目" },
  { queued: "排版产物", running: "正在排版产物", done: "已排版产物" },
] as const;

function ArtifactPreview() {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Text as="h3" size="label-md">
          发布清单
        </Text>
        <Text as="p" size="body-sm" tone="secondary">
          根据 4 条发布笔记整理。
        </Text>
      </div>
      <ol className="flex list-decimal flex-col gap-2 pl-4 text-body-sm text-content-secondary marker:text-content-tertiary">
        <li className="min-w-0 wrap-anywhere">确认 20% 发布折扣</li>
        <li className="min-w-0 wrap-anywhere">安排邮件通讯在 09:00 发送</li>
        <li className="min-w-0 wrap-anywhere">发布主视觉图与短视频</li>
        <li className="min-w-0 wrap-anywhere">检查更新日志条目</li>
      </ol>
    </div>
  );
}
