"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import { HoverCard } from "./HoverCard";

export const Basic = () => (
  <div className="flex items-center gap-3">
    <HoverCard>
      <HoverCard.Trigger asChild>
        <Button variant="outlined">查看定义</Button>
      </HoverCard.Trigger>
      <HoverCard.Content className="w-72 p-3">
        <p className="text-label-sm text-content-primary">HoverCard</p>
        <p className="mt-1 text-body-sm text-content-secondary">
          悬停或聚焦触发器时显示补充信息；指针可以移入卡片继续阅读或操作其中的链接与按钮。
        </p>
      </HoverCard.Content>
    </HoverCard>
    <span className="text-body-sm text-content-secondary">悬停或聚焦查看定义</span>
  </div>
);

export const Interactive = () => {
  const [follows, setFollows] = useState(0);
  return (
    <div className="flex items-center gap-3">
      <HoverCard>
        <HoverCard.Trigger asChild>
          <Button variant="tonal">查看贡献者</Button>
        </HoverCard.Trigger>
        <HoverCard.Content side="bottom" align="start" sideOffset={8} className="w-72 p-3">
          <p className="text-label-sm text-content-primary">wrenfield</p>
          <p className="mt-1 text-body-sm text-content-secondary">
            维护 bdesign 的 token 管线和文档站，最近提交了 12 个组件。
          </p>
          <Button
            variant="text"
            size="sm"
            className="mt-2"
            onClick={() => setFollows((count) => count + 1)}
          >
            关注（{follows}）
          </Button>
        </HoverCard.Content>
      </HoverCard>
      <span className="text-body-sm text-content-secondary">已关注 {follows} 次</span>
    </div>
  );
};
