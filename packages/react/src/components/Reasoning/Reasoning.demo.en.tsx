"use client";

import { useState } from "react";
import { Reasoning } from "./Reasoning";

export const ReasoningSteps = () => {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex w-full max-w-md flex-col gap-1">
      <Reasoning
        title="Thinking through the fix"
        status="thinking"
        preview={"Identify the failed banner state."}
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            id: "hook",
            text: "The failure banner already receives the failed sync state.",
          },
          {
            id: "retry",
            text: "The hook exposes a retry callback, so the banner can reuse it.",
          },
        ]}
      />
      <Reasoning
        title={"Thought for 3\u00a0seconds"}
        status="done"
        preview={"Reuse the existing retry callback."}
        defaultOpen
        steps={[
          { id: "reuse", text: "Reuse the existing retry callback without new request state." },
          { id: "test", text: "Add one test for the click path." },
        ]}
      />
    </div>
  );
};
