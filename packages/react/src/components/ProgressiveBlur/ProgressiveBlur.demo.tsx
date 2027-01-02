"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import { ProgressiveBlur } from "./ProgressiveBlur";

const LINES = Array.from({ length: 12 }, (_, index) => `第 ${index + 1} 行滚动内容`);

export const ScrollingEdge = () => {
  const [edge, setEdge] = useState<"top" | "bottom">("top");

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex gap-2">
        <Button
          variant={edge === "top" ? "tonal" : "ghost"}
          size="sm"
          aria-pressed={edge === "top"}
          onClick={() => setEdge("top")}
        >
          顶部模糊
        </Button>
        <Button
          variant={edge === "bottom" ? "tonal" : "ghost"}
          size="sm"
          aria-pressed={edge === "bottom"}
          onClick={() => setEdge("bottom")}
        >
          底部模糊
        </Button>
      </div>
      <div className="h-52 overflow-hidden rounded-lg border border-border-default bg-surface-default">
        <div className="h-full overflow-y-auto text-body-md text-content-primary">
          {edge === "top" ? <ProgressiveBlur edge="top" placement="sticky" /> : null}
          <div className="flex flex-col gap-3 px-4 pt-16 pb-16">
            {LINES.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          {edge === "bottom" ? <ProgressiveBlur edge="bottom" placement="sticky" /> : null}
        </div>
      </div>
    </div>
  );
};
