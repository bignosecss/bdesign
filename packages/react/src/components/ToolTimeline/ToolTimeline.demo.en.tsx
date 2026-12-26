"use client";

import { useState, type ReactNode } from "react";
import { Button } from "../Button/Button";
import { ToolTimeline as ToolTimelineRoot } from "./ToolTimeline";

function DemoPlayback({ children }: { children: ReactNode }) {
  const [playing, setPlaying] = useState(true);
  return (
    <div className="flex w-full flex-col gap-3" data-playing={playing}>
      {children}
      <Button
        variant="outlined"
        size="sm"
        className="self-start"
        onClick={() => setPlaying((current) => !current)}
      >
        {playing ? "Pause animations" : "Play animations"}
      </Button>
    </div>
  );
}

export const ToolTimeline = () => (
  <DemoPlayback>
    <ToolTimelineRoot
      label="Tool activity"
      heading="Running 2 tools"
      className="max-w-md"
      items={[
        { id: "brainstorm", title: "Brainstorm capabilities", status: "done" },
        {
          id: "youtube",
          title: "Scrubbing YouTube videos",
          status: "running",
          meta: "3 files",
        },
        { id: "draft", title: "Writing capabilities", status: "queued" },
      ]}
    />
  </DemoPlayback>
);
