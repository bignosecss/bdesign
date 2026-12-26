"use client";

import { useState } from "react";
import { Checkpoint } from "./Checkpoint";

export const RestorableCheckpoint = () => {
  const [restored, setRestored] = useState(false);
  return (
    <div className="w-full max-w-lg">
      <Checkpoint
        title="Checkpoint before editing files"
        meta="3 files"
        state={restored ? "restored" : "saved"}
        onRestore={() => setRestored(true)}
      />
    </div>
  );
};
