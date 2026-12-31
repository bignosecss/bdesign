"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Diff, type DiffLine } from "@bdesign-react/Diff";
import { FileTree, type FileTreeItem } from "@bdesign-react/FileTree";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Trace } from "@bdesign-react/Trace";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

const FILES: FileTreeItem[] = [
  { id: "sync", path: "src/lib/sync.ts", status: "modified", meta: "+8 −4" },
  { id: "hook", path: "src/hooks/useSync.ts", status: "modified", meta: "+2 −1" },
  { id: "test", path: "src/lib/sync.test.ts", status: "added", meta: "+18" },
  { id: "legacy", path: "src/lib/legacy-sync.ts", status: "removed", meta: "−31" },
];

const DIFFS: Record<string, { meta: string; lines: DiffLine[] }> = {
  sync: {
    meta: "+8 −4",
    lines: [
      {
        type: "context",
        oldLine: 18,
        newLine: 18,
        content: "export async function sync(url: string) {",
      },
      { type: "removed", oldLine: 19, content: "  const response = await fetch(url);" },
      { type: "added", newLine: 19, content: "  const response = await retry(() => fetch(url));" },
      {
        type: "context",
        oldLine: 20,
        newLine: 20,
        content: "  if (!response.ok) throw new SyncError(response.status);",
      },
      { type: "added", newLine: 21, content: "  return response.json();" },
      { type: "context", oldLine: 21, newLine: 22, content: "}" },
    ],
  },
  hook: {
    meta: "+2 −1",
    lines: [
      { type: "context", oldLine: 7, newLine: 7, content: "const { mutate } = useMutation({" },
      { type: "removed", oldLine: 8, content: "  mutationFn: fetchSync," },
      { type: "added", newLine: 8, content: "  mutationFn: () => sync(endpoint)," },
      { type: "context", oldLine: 9, newLine: 9, content: "});" },
    ],
  },
  test: {
    meta: "+18",
    lines: [
      { type: "added", newLine: 1, content: 'import { describe, expect, it } from "vitest";' },
      { type: "added", newLine: 2, content: 'import { sync } from "./sync";' },
      { type: "added", newLine: 3, content: "" },
      { type: "added", newLine: 4, content: 'describe("sync", () => {' },
      { type: "added", newLine: 5, content: '  it("retries a failed request", async () => {' },
      {
        type: "added",
        newLine: 6,
        content: "    await expect(sync(url)).resolves.toMatchObject({ ok: true });",
      },
      { type: "added", newLine: 7, content: "  });" },
      { type: "added", newLine: 8, content: "});" },
    ],
  },
  legacy: {
    meta: "−31",
    lines: [
      { type: "removed", oldLine: 1, content: "// Legacy sync path kept behind a flag." },
      { type: "removed", oldLine: 2, content: "export function legacySync(url: string) {" },
      { type: "removed", oldLine: 3, content: "  return navigator.sendBeacon(url);" },
      { type: "removed", oldLine: 4, content: "}" },
    ],
  },
};

const TRANSITIONS = [{ delay: 900 }, { delay: 1100 }, { delay: 1600 }];

export const FileChanges = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [selected, setSelected] = useState("sync");
  const [value, setValue] = useState("");
  const step = controller.step;
  const diff = DIFFS[selected] ?? DIFFS.sync!;
  const selectedPath = FILES.find((file) => file.id === selected)?.path;

  return (
    <ScenarioStage slug="file-changes" title="文件改动" controller={controller}>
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
            label="文件改动对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>把同步重试移到共享 helper 里。</Bubble>
            </Message>
            <Message from="assistant" label="助手改动摘要">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={
                    step >= 3
                      ? "已更新 4 个文件"
                      : step >= 1
                        ? "已编辑 4 个文件"
                        : "正在规划文件改动"
                  }
                  status={step >= 1 ? "done" : "running"}
                  meta={step >= 1 ? "+28 −36" : undefined}
                />
                {step >= 1 ? (
                  <div className="grid gap-2 sm:grid-cols-[13rem_minmax(0,1fr)]">
                    <FileTree
                      label="改动的文件"
                      labels={{
                        added: "新增",
                        modified: "修改",
                        removed: "删除",
                        renamed: "重命名",
                      }}
                      items={FILES}
                      selectedId={selected}
                      onSelect={setSelected}
                    />
                    <Diff
                      label={`${selectedPath ?? "文件"} 的改动`}
                      path={selectedPath}
                      meta={diff.meta}
                      lines={diff.lines}
                      labels={{ added: "新增", removed: "删除" }}
                    />
                  </div>
                ) : null}
                {step >= 2 ? (
                  <Markdown>
                    {"共享的 `retry` helper 已包裹 `fetch`，旧的同步路径已删除。"}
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
