"use client";

import { useState } from "react";
import { Confirmation } from "./Confirmation";

export const Approval = () => {
  const [result, setResult] = useState<"idle" | "approved" | "denied">("idle");

  return (
    <Confirmation
      title="Publish 3 drafts to Wrenfield?"
      description="This makes them public on your blog and newsletter."
      result={result}
      onAllow={() => setResult("approved")}
      onDeny={() => setResult("denied")}
    />
  );
};
