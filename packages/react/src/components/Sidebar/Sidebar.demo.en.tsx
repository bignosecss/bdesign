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
  { id: "digest", title: "Weekly research digest" },
  { id: "integral", title: "Gaussian integral" },
  { id: "long", title: "A deliberately long conversation title to show fading and marquee" },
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
        resizeLabel="Resize sidebar"
        className="h-80 overflow-hidden rounded-lg border border-border-default"
        panel={
          <SidebarPanel>
            <SidebarHeader>
              <span className="min-w-0 flex-1 truncate text-headline-md text-content-primary">
                Workspace
              </span>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Hide
              </Button>
            </SidebarHeader>
            <div className="px-3 pb-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-10 w-full justify-start px-2 text-body-md text-content-navigation hover:text-content-primary"
              >
                New chat
              </Button>
            </div>
            <SidebarList label="Conversations">
              <p className="px-3 pb-1 pt-3 text-body-sm text-content-navigation">Recent</p>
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
              <p className="px-2 text-body-sm text-content-navigation">Local demo</p>
            </SidebarFooter>
          </SidebarPanel>
        }
        rail={
          <SidebarRail>
            <Button
              variant="ghost"
              size="sm"
              className="size-10 p-0"
              aria-label="Expand sidebar"
              onClick={() => setOpen(true)}
            >
              »
            </Button>
          </SidebarRail>
        }
      >
        <div className="flex h-full items-center justify-center p-6 text-body-sm text-content-secondary">
          Main content
        </div>
      </Sidebar>
      <p role="status" className="text-body-sm text-content-secondary">
        {open ? `Expanded at ${width}px` : "Collapsed to icon rail"}
      </p>
    </div>
  );
};
