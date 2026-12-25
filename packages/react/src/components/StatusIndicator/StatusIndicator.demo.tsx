"use client";

import { useState, type ReactNode } from "react";
import { Button } from "../Button/Button";
import { StatusIndicator } from "./StatusIndicator";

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

export const Status = () => (
  <DemoPlayback>
    <div className="flex flex-col gap-3">
      <StatusIndicator variant="dots" label="Assistant is thinking" />
      <StatusIndicator variant="shimmer" label="Thinking about your request…" />
      <StatusIndicator variant="ticker" label="Working 3s" state="working" />
      <StatusIndicator variant="phase" label="Reading 3 sources" state="working" />
      <StatusIndicator variant="ticker" label="Worked for 12s" state="done" />
      <StatusIndicator variant="phase" label="The request failed" state="error" />
    </div>
  </DemoPlayback>
);
