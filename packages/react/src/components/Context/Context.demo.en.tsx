"use client";

import { Context } from "./Context";

export const ContextUsage = () => (
  <div className="flex w-full max-w-lg items-center justify-between gap-3">
    <p className="min-w-0 text-body-sm text-content-secondary">
      Context usage sits at the end of the composer toolbar.
    </p>
    <Context
      label="Context usage"
      used={42000}
      limit={128000}
      items={[
        { id: "system", label: "System prompt", tokens: 4200 },
        { id: "tools", label: "Tools", tokens: 6800 },
        { id: "messages", label: "Messages", tokens: 25100 },
        { id: "attachments", label: "Attachments", tokens: 5900 },
      ]}
    />
  </div>
);
