"use client";

import { ToolCall } from "./ToolCall";

export const ToolCalls = () => (
  <div className="flex w-full max-w-md flex-col gap-2">
    <ToolCall title="Searched the web" status="done" meta="12 results" defaultOpen>
      <ul className="flex flex-col gap-2">
        <li>
          <b className="text-label-sm text-content-primary">wrenfield.com</b> — Battery life guide
        </li>
        <li>
          <b className="text-label-sm text-content-primary">ebike-review.com</b> — Range in cold
          weather
        </li>
        <li>
          <b className="text-label-sm text-content-primary">reddit.com</b> — r/ebikes battery thread
        </li>
      </ul>
    </ToolCall>
    <ToolCall title="Scrubbing YouTube videos" status="running" meta="3 sources">
      <p>Reading titles and captions from 3 videos.</p>
    </ToolCall>
  </div>
);
