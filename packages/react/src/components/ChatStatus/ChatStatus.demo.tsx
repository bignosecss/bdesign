"use client";

import { useState, type ReactNode } from "react";
import { Button } from "../Button/Button";
import { ChatStatus } from "./ChatStatus";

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
      <ChatStatus variant="dots" label="Assistant is thinking" />
      <ChatStatus variant="shimmer" label="Thinking about your request…" />
      <ChatStatus variant="ticker" label="Working 3s" state="working" />
      <ChatStatus variant="phase" label="Reading 3 sources" state="working" />
      <ChatStatus variant="ticker" label="Worked for 12s" state="done" />
      <ChatStatus variant="phase" label="The request failed" state="error" />
    </div>
  </DemoPlayback>
);
