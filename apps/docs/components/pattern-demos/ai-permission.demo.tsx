"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Confirmation } from "@bdesign-react/Confirmation";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { ToolCall } from "@bdesign-react/ToolCall";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

export const PermissionBeforeAction = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [branch, setBranch] = useState<"approved" | "denied" | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const outcome = finished ? branch : null;

  useEffect(() => {
    setBranch(null);
    setDetailsOpen(true);
  }, [controller.run]);

  const decide = (next: "approved" | "denied") => {
    if (controller.gate !== "permission") return;
    setBranch(next);
    setDetailsOpen(false);
    controller.resolveGate();
  };

  const toolTitle =
    branch === "approved"
      ? "已发布 3 篇草稿"
      : branch === "denied"
        ? "已准备 3 篇草稿"
        : step >= 2
          ? "已准备 3 篇草稿"
          : "正在检查 3 篇草稿";
  const toolMeta =
    branch === "approved"
      ? "已上线"
      : branch === "denied"
        ? "未更改"
        : step >= 2
          ? "wrenfield.com"
          : "3 篇";
  const toolStatus = branch === null && step < 2 ? "running" : "done";

  return (
    <ScenarioStage slug="permission" title="执行前授权" controller={controller}>
      <StageSurface>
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
          <MessageScroller
            label="授权对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user" label="用户消息">
              <Bubble>把昨天确认的三篇草稿发布出去。</Bubble>
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="授权检查">
                <div className="flex w-full flex-col gap-2">
                  <ToolCall
                    title={toolTitle}
                    status={toolStatus}
                    meta={toolMeta}
                    open={detailsOpen}
                    onOpenChange={setDetailsOpen}
                    className="max-w-md"
                  >
                    <ul className="flex flex-col gap-1.5">
                      <li>寒冷天气电池指南</li>
                      <li>一次充电应该用多久</li>
                      <li>悄悄耗电的五个习惯</li>
                      <li className="text-content-primary">目标：wrenfield.com 博客</li>
                    </ul>
                  </ToolCall>
                  {step >= 2 ? (
                    <Confirmation
                      title="发布 3 篇草稿到 Wrenfield？"
                      description="发布后会在博客和邮件通讯中公开可见。"
                      result={branch ?? "idle"}
                      onAllow={() => decide("approved")}
                      onDeny={() => decide("denied")}
                      allowLabel="允许"
                      denyLabel="拒绝"
                      approvedText="已允许 — 动作已生效"
                      deniedText="已拒绝 — 未发生任何更改"
                    />
                  ) : null}
                </div>
              </Message>
            ) : null}
            {finished && outcome ? (
              <Message from="assistant" label="授权结果">
                <Markdown flash>
                  {outcome === "approved"
                    ? "已把 **3 篇草稿**发布到 Wrenfield，现在可在[博客](https://wrenfield.com)和邮件通讯中查看。\n\n- 寒冷天气电池指南\n- 一次充电应该用多久\n- 悄悄耗电的五个习惯"
                    : "未做任何更改 — **3 篇草稿**仍保持私密。"}
                </Markdown>
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TRANSITIONS = [{ delay: 600 }, { delay: 900, gate: "permission" }, { delay: 800 }];
