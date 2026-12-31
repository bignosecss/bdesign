"use client";

import { useRef, useState } from "react";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuGroup,
  MenuGroupLabel,
  MenuSeparator,
} from "../Menu/Menu";
import { Text } from "../Text/Text";
import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltip/Tooltip";
import { PromptInput, type PromptInputAttachment, type PromptInputQueuedItem } from "./PromptInput";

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
    <div className="flex w-full max-w-2xl flex-col gap-2">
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
          <Tooltip>
            <TooltipTrigger
              disabled={attachments.length >= FILES.length}
              render={
                <IconButton
                  label="添加附件"
                  variant="ghost"
                  size="sm"
                  className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                  onClick={attach}
                  disabled={attachments.length >= FILES.length}
                />
              }
            >
              <PaperclipIcon />
            </TooltipTrigger>
            <TooltipContent>添加附件</TooltipContent>
          </Tooltip>
        }
        toolbarEnd={
          <>
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                  />
                }
              >
                {`模型：${model} · 强度：${effortLabel}`}
              </MenuTrigger>
              <MenuContent aria-label="模型与强度">
                <MenuGroup>
                  <MenuGroupLabel>模型</MenuGroupLabel>
                  {MODELS.map((item) => (
                    <MenuItem key={item} onClick={() => setModel(item)}>
                      {item}
                    </MenuItem>
                  ))}
                </MenuGroup>
                <MenuSeparator />
                <MenuGroup>
                  <MenuGroupLabel>推理强度</MenuGroupLabel>
                  {EFFORTS.map((item) => (
                    <MenuItem key={item.id} onClick={() => setEffort(item.id)}>
                      {item.zh}
                    </MenuItem>
                  ))}
                </MenuGroup>
              </MenuContent>
            </Menu>
          </>
        }
      />
      <Text as="p" size="body-sm" tone="secondary" role="status">
        {sent ? `已发送：${sent}` : "附件位于左侧 toolbar，模型控件位于发送按钮前。"}
      </Text>
    </div>
  );
};

export const ComposerQueue = () => {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([]);
  const [generating, setGenerating] = useState(true);
  const [queued, setQueued] = useState<PromptInputQueuedItem[]>([
    {
      id: "queued-brief",
      text: "对照发布简报核对电池续航说法",
      attachments: [{ id: "brief", label: "brief.pdf" }],
    },
  ]);
  const [status, setStatus] = useState<string | null>(null);
  const nextId = useRef(1);

  const attach = () => {
    const next = FILES.find((file) => !attachments.some((item) => item.id === file.id));
    if (next) setAttachments((current) => [...current, next]);
  };

  const queue = () => {
    const text = value.trim();
    if (!text && attachments.length === 0) return;
    const item: PromptInputQueuedItem = {
      id: `queued-${nextId.current++}`,
      text,
      attachments: attachments.length > 0 ? attachments : undefined,
    };
    setQueued((current) => [...current, item]);
    setValue("");
    setAttachments([]);
    setStatus(`已排队：${text || "仅附件"}`);
  };

  const edit = (id: string) => {
    const item = queued.find((entry) => entry.id === id);
    if (!item) return;
    setValue(item.text);
    setAttachments(item.attachments ?? []);
    setQueued((current) => current.filter((entry) => entry.id !== id));
    setStatus(`正在编辑：${item.text || "仅附件"}`);
  };

  const steer = (id: string) => {
    const item = queued.find((entry) => entry.id === id);
    if (!item) return;
    setQueued((current) => current.filter((entry) => entry.id !== id));
    setStatus(`已插队：${item.text || "仅附件"}`);
  };

  const remove = (id: string) => {
    setQueued((current) => current.filter((entry) => entry.id !== id));
    setStatus("已移除排队消息。");
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <PromptInput
        label="消息"
        placeholder="生成中继续输入要排队的追问…"
        submitLabel="发送"
        stopLabel="停止生成"
        keyboardHint="按 Enter 发送，Shift+Enter 换行。"
        value={value}
        onValueChange={setValue}
        onSubmit={() => {
          setStatus(`已发送：${value.trim() || "仅附件"}`);
          setValue("");
          setAttachments([]);
          setGenerating(true);
        }}
        onStop={() => {
          setGenerating(false);
          setStatus("已停止生成。");
        }}
        state={generating ? "generating" : "idle"}
        attachments={attachments}
        onRemoveAttachment={(id) =>
          setAttachments((current) => current.filter((item) => item.id !== id))
        }
        queued={queued}
        onQueueAdd={queue}
        onQueueEdit={edit}
        onQueueSteer={steer}
        onQueueRemove={remove}
        queueLabel="待发送消息"
        steerLabel="插队"
        editLabel="编辑排队消息"
        removeLabel="移除排队消息"
        queuedAddLabel="生成中按 Enter 将下一条消息加入队列。"
        toolbar={
          <Tooltip>
            <TooltipTrigger
              disabled={attachments.length >= FILES.length}
              render={
                <IconButton
                  label="添加附件"
                  variant="ghost"
                  size="sm"
                  className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                  onClick={attach}
                  disabled={attachments.length >= FILES.length}
                />
              }
            >
              <PaperclipIcon />
            </TooltipTrigger>
            <TooltipContent>添加附件</TooltipContent>
          </Tooltip>
        }
      />
      <Text as="p" size="body-sm" tone="secondary" role="status">
        {status ??
          (generating
            ? "输入追问并按 Enter，可在生成中将它加入队列。"
            : "已停止：发送按钮已恢复。")}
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
