"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { Menu } from "../Menu/Menu";
import { Text } from "../Text/Text";
import { PromptInput, type PromptInputAttachment } from "./PromptInput";

function PaperclipIcon() {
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
      <path d="M11.5 4.5l-5.6 5.6a1.8 1.8 0 1 0 2.6 2.6l5.6-5.6a3.2 3.2 0 0 0-4.5-4.5L4.2 8.5" />
    </svg>
  );
}

const FILES: PromptInputAttachment[] = [
  { id: "brief", label: "brief.pdf" },
  { id: "notes", label: "notes.md" },
  { id: "data", label: "data.csv" },
];

const MODELS = ["Wrenfield 2", "Wrenfield 1"];
const EFFORTS = [
  { id: "low", en: "Low", zh: "低" },
  { id: "medium", en: "Medium", zh: "中" },
  { id: "high", en: "High", zh: "高" },
];

export const Composer = () => {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([
    { id: "brief", label: "brief.pdf" },
  ]);
  const [sent, setSent] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <PromptInput
        label="消息"
        keyboardHint="按 Enter 发送，Shift+Enter 换行。"
        value={value}
        onValueChange={setValue}
        onSubmit={() => {
          setSent(value.trim() || "仅附件");
          setValue("");
          setAttachments([]);
        }}
        attachments={attachments}
        onRemoveAttachment={(id) =>
          setAttachments((current) => current.filter((item) => item.id !== id))
        }
      />
      <Text as="p" size="body-sm" tone="secondary" role="status">
        {sent ? `已发送：${sent}` : "仅附件也可以发送。"}
      </Text>
    </div>
  );
};

export const ComposerGenerating = () => {
  const [value, setValue] = useState("总结电池研究");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([
    { id: "brief", label: "brief.pdf" },
  ]);
  const [generating, setGenerating] = useState(true);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <PromptInput
        label="消息"
        keyboardHint="按 Enter 发送，Shift+Enter 换行。"
        value={value}
        onValueChange={setValue}
        onSubmit={() => setGenerating(true)}
        onStop={() => setGenerating(false)}
        state={generating ? "generating" : "idle"}
        attachments={attachments}
        onRemoveAttachment={(id) =>
          setAttachments((current) => current.filter((item) => item.id !== id))
        }
      />
      <Text as="p" size="body-sm" tone="secondary">
        {generating ? "生成中：按停止回到空闲。" : "已停止：发送按钮已恢复。"}
      </Text>
    </div>
  );
};

export const ComposerToolbar = () => {
  const [value, setValue] = useState("");
  const [model, setModel] = useState(MODELS[0]);
  const [effort, setEffort] = useState("medium");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([]);
  const [sent, setSent] = useState<string | null>(null);
  const effortLabel = EFFORTS.find((item) => item.id === effort)?.zh ?? effort;

  const attach = () => {
    const next = FILES.find((file) => !attachments.some((item) => item.id === file.id));
    if (next) setAttachments((current) => [...current, next]);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <PromptInput
        label="消息"
        placeholder="输入问题或描述修改…"
        submitLabel="发送"
        stopLabel="停止生成"
        keyboardHint="按 Enter 发送，Shift+Enter 换行。"
        value={value}
        onValueChange={setValue}
        onSubmit={() => {
          setSent(`${value.trim() || "仅附件"}（${model} · ${effortLabel}）`);
          setValue("");
          setAttachments([]);
        }}
        attachments={attachments}
        onRemoveAttachment={(id) =>
          setAttachments((current) => current.filter((item) => item.id !== id))
        }
        toolbar={
          <>
            <IconButton
              label="添加附件"
              variant="ghost"
              size="sm"
              onClick={attach}
              disabled={attachments.length >= FILES.length}
            >
              <PaperclipIcon />
            </IconButton>
            <Menu>
              <Menu.Trigger render={<Button variant="ghost" size="sm" />}>
                {`模型：${model} · 强度：${effortLabel}`}
              </Menu.Trigger>
              <Menu.Content aria-label="模型与强度">
                <Menu.Group>
                  <Menu.GroupLabel>模型</Menu.GroupLabel>
                  {MODELS.map((item) => (
                    <Menu.Item key={item} onClick={() => setModel(item)}>
                      {item}
                    </Menu.Item>
                  ))}
                </Menu.Group>
                <Menu.Separator />
                <Menu.Group>
                  <Menu.GroupLabel>推理强度</Menu.GroupLabel>
                  {EFFORTS.map((item) => (
                    <Menu.Item key={item.id} onClick={() => setEffort(item.id)}>
                      {item.zh}
                    </Menu.Item>
                  ))}
                </Menu.Group>
              </Menu.Content>
            </Menu>
          </>
        }
      />
      <Text as="p" size="body-sm" tone="secondary" role="status">
        {sent ? `已发送：${sent}` : "工具栏控件在发送按钮左侧，仅附件也可以发送。"}
      </Text>
    </div>
  );
};

export const ComposerError = () => {
  const [value, setValue] = useState("总结发布说明");
  const [error, setError] = useState<string | undefined>("消息发送失败，请重试。");

  return (
    <div className="w-full max-w-md">
      <PromptInput
        label="消息"
        keyboardHint="按 Enter 发送，Shift+Enter 换行。"
        value={value}
        onValueChange={(next) => {
          setValue(next);
          setError(undefined);
        }}
        onSubmit={() => setError("消息发送失败，请重试。")}
        error={error}
      />
    </div>
  );
};

export const ComposerDisabled = () => (
  <div className="w-full max-w-md">
    <PromptInput
      label="消息"
      keyboardHint="按 Enter 发送，Shift+Enter 换行。"
      value="总结发布说明"
      onValueChange={() => {}}
      onSubmit={() => {}}
      disabled
    />
  </div>
);
