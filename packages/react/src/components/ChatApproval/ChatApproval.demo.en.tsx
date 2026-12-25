"use client";

import { useState } from "react";
import { ChatApproval } from "./ChatApproval";

export const Approval = () => {
  const [result, setResult] = useState<"idle" | "approved" | "denied">("idle");

  return (
    <ChatApproval
      title="Publish 3 drafts to Wrenfield?"
      description="This makes them public on your blog and newsletter."
      result={result}
      onAllow={() => setResult("approved")}
      onDeny={() => setResult("denied")}
    />
  );
};
