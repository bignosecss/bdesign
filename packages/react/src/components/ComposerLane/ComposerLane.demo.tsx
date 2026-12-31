"use client";

import { useState } from "react";
import { Bubble } from "../Bubble/Bubble";
import { Chat } from "../Chat/Chat";
import { Message } from "../Message/Message";
import { MessageScroller } from "../MessageScroller/MessageScroller";
import { PromptInput } from "../PromptInput/PromptInput";
import { ComposerLane } from "./ComposerLane";

const LINES = [
  "把发布说明压缩成三条要点。",
  "要点一：先发布给内部团队。",
  "要点二：观察一天错误率再放量。",
  "要点三：下周同步给所有用户。",
];

export const OverlayComposer = () => {
  const [value, setValue] = useState("");
  const [sent, setSent] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Chat
        className="h-72 w-full overflow-hidden rounded-lg border border-border-default bg-surface-page"
        composerPlacement="overlay"
        composer={
          <ComposerLane className="mx-auto w-full max-w-sm">
            <PromptInput
              label="消息"
              placeholder="继续输入…"
              value={value}
              onValueChange={setValue}
              onSubmit={() => {
                setSent(value.trim() || "空消息");
                setValue("");
              }}
            />
          </ComposerLane>
        }
      >
        <MessageScroller label="对话" stickToBottom className="min-h-0 flex-1">
          {LINES.map((line, index) => (
            <Message key={line} from={index % 2 === 0 ? "user" : "assistant"}>
              {index % 2 === 0 ? <Bubble>{line}</Bubble> : line}
            </Message>
          ))}
        </MessageScroller>
      </Chat>
      <p role="status" className="text-body-sm text-content-secondary">
        {sent ? `已发送：${sent}` : "通道上方透明，仅外壳与底部条带遮住滚动内容。"}
      </p>
    </div>
  );
};
