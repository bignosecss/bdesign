"use client";

import { useState } from "react";
import { Checkpoint } from "./Checkpoint";

export const RestorableCheckpoint = () => {
  const [restored, setRestored] = useState(false);
  return (
    <div className="w-full max-w-lg">
      <Checkpoint
        title="改动文件前的检查点"
        meta="3 个文件"
        restoreLabel="恢复"
        restoredLabel="已恢复"
        state={restored ? "restored" : "saved"}
        onRestore={() => setRestored(true)}
      />
    </div>
  );
};
