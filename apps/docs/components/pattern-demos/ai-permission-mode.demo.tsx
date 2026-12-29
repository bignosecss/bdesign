"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Confirmation } from "@bdesign-react/Confirmation";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import {
  PermissionMode,
  type PermissionModeId,
  type PermissionModeOption,
} from "@bdesign-react/PermissionMode";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const MODES: PermissionModeOption[] = [
  {
    id: "approval-required",
    label: "需审批",
    description: "执行命令或修改文件前先询问。",
  },
  {
    id: "auto-accept-edits",
    label: "自动接受改动",
    description: "自动允许文件改动，其他动作仍先询问。",
  },
  {
    id: "auto",
    label: "自动",
    description: "受支持的提供方自动批准常规动作，其余情况仍会询问。",
  },
  {
    id: "full-access",
    label: "完全访问",
    description: "执行命令和改动文件都不再弹出确认。",
  },
];

const TRANSITIONS = [
  { delay: 800 },
  { delay: 1000, gate: "permission" },
  { delay: 900 },
  { delay: 1100 },
];

type Outcome = "approved" | "denied" | "auto" | null;

export const PermissionModeFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const { gate, resolveGate } = controller;
  const [value, setValue] = useState("");
  const [mode, setMode] = useState<PermissionModeId>("approval-required");
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [autoBy, setAutoBy] = useState<string | null>(null);
  const step = controller.step;
  const finished = step >= 4;

  useEffect(() => {
    setValue("");
    setMode("approval-required");
    setOutcome(null);
    setAutoBy(null);
  }, [controller.run]);

  // 更宽松的模式会跳过手动确认，并记录是哪个模式自动批准。
  useEffect(() => {
    if (gate !== "permission" || outcome !== null || mode === "approval-required") return;
    setOutcome("auto");
    setAutoBy(MODES.find((option) => option.id === mode)?.label ?? mode);
    resolveGate();
  }, [gate, mode, outcome, resolveGate]);

  const decide = (next: "approved" | "denied") => {
    if (controller.gate !== "permission" || outcome !== null) return;
    setOutcome(next);
    controller.resolveGate();
  };

  const denied = outcome === "denied";

  return (
    <ScenarioStage slug="permission-mode" title="权限模式" controller={controller}>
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
                toolbarEnd={
                  <PermissionMode
                    label="权限模式"
                    title="权限"
                    modes={MODES}
                    mode={mode}
                    onModeChange={setMode}
                  />
                }
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="权限模式对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>把 src/ 里的 sync 重命名为 retrySync。</Bubble>
            </Message>
            <Message from="assistant" label="权限检查">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={step >= 1 ? "已检查 3 处引用" : "正在检查 src/ 中的引用"}
                  status={step >= 1 ? "done" : "running"}
                  meta={step >= 1 ? "3 个文件" : undefined}
                />
                {step >= 2 ? (
                  outcome === "auto" ? (
                    <Trace
                      title={`已由 ${autoBy ?? "当前模式"} 自动批准`}
                      status="done"
                      meta="未询问"
                    />
                  ) : (
                    <Confirmation
                      title="在 3 个文件里把 sync 重命名为 retrySync？"
                      description="将编辑 src/lib/sync.ts、src/hooks/useSync.ts 与 src/lib/sync.test.ts。"
                      result={outcome === "approved" || outcome === "denied" ? outcome : "idle"}
                      onAllow={() => decide("approved")}
                      onDeny={() => decide("denied")}
                      allowLabel="允许修改"
                      denyLabel="拒绝"
                      approvedText="已允许 — 继续执行修改"
                      deniedText="已拒绝 — 未更改任何文件"
                    />
                  )
                ) : null}
                {step >= 3 ? (
                  <Trace
                    title={
                      denied
                        ? "未更改任何文件"
                        : step >= 4
                          ? "已重命名 3 处引用"
                          : "正在把 sync 重命名为 retrySync"
                    }
                    status={denied || step >= 4 ? "done" : "running"}
                    meta={denied ? undefined : "3 个文件"}
                  />
                ) : null}
                {finished ? (
                  <Markdown streaming={step === 4 && !controller.reducedMotion} caret={false}>
                    {denied
                      ? "未做任何更改 — `sync` 仍保持原名。"
                      : "已在 3 个文件中把 `sync` 重命名为 `retrySync`，并更新了所有导入。"}
                  </Markdown>
                ) : null}
              </div>
            </Message>
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};
