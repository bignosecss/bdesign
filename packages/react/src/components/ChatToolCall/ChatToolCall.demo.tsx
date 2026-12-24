"use client";

import { ChatToolCall } from "./ChatToolCall";

export const ToolCalls = () => (
  <div className="flex w-full max-w-md flex-col gap-2">
    <ChatToolCall title="Searched the web" status="done" meta="12 results" defaultOpen>
      <ul className="flex flex-col gap-2">
        <li>
          <b className="font-medium text-content-primary">wrenfield.com</b> — Battery life guide
        </li>
        <li>
          <b className="font-medium text-content-primary">ebike-review.com</b> — Range in cold
          weather
        </li>
        <li>
          <b className="font-medium text-content-primary">reddit.com</b> — r/ebikes battery thread
        </li>
      </ul>
    </ChatToolCall>
    <ChatToolCall title="Scrubbing YouTube videos" status="running" meta="3 sources" />
  </div>
);
