"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarList,
  SidebarPanel,
  SidebarRail,
} from "./Sidebar";

const CONVERSATIONS = [
  { id: "digest", title: "每周调研摘要" },
  { id: "integral", title: "高斯积分" },
  { id: "long", title: "一个非常长的对话标题用来展示渐隐和悬停滚动效果" },
];

export const Collapsible = () => {
  const [open, setOpen] = useState(true);
  const [width, setWidth] = useState(232);
  const [activeId, setActiveId] = useState("digest");

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <Sidebar
        open={open}
        width={width}
        onWidthChange={setWidth}
        resizeLabel="调整侧栏宽度"
        className="h-80 overflow-hidden rounded-lg border border-border-default"
        panel={
          <SidebarPanel>
            <SidebarHeader>
              <span className="min-w-0 flex-1 truncate text-headline-md text-content-primary">
                工作区
              </span>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                收起
              </Button>
            </SidebarHeader>
            <div className="px-3 pb-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-10 w-full justify-start px-2 text-body-md text-content-navigation hover:text-content-primary"
              >
                新聊天
              </Button>
            </div>
            <SidebarList label="对话">
              <p className="px-3 pb-1 pt-3 text-body-sm text-content-navigation">最近</p>
              <ul className="flex flex-col gap-0.5">
                {CONVERSATIONS.map((conversation) => (
                  <SidebarItem
                    key={conversation.id}
                    itemId={conversation.id}
                    title={conversation.title}
                    active={conversation.id === activeId}
                    onSelect={() => setActiveId(conversation.id)}
                  />
                ))}
              </ul>
            </SidebarList>
            <SidebarFooter>
              <p className="px-2 text-body-sm text-content-navigation">本地演示</p>
            </SidebarFooter>
          </SidebarPanel>
        }
        rail={
          <SidebarRail>
            <Button
              variant="ghost"
              size="sm"
              className="size-10 p-0"
              aria-label="展开侧栏"
              onClick={() => setOpen(true)}
            >
              »
            </Button>
          </SidebarRail>
        }
      >
        <div className="flex h-full items-center justify-center p-6 text-body-sm text-content-secondary">
          主内容区域
        </div>
      </Sidebar>
      <p role="status" className="text-body-sm text-content-secondary">
        {open ? `展开，宽度 ${width}px` : "已收起为图标栏"}
      </p>
    </div>
  );
};
