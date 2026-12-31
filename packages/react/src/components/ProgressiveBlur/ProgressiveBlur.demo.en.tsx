"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import { ProgressiveBlur } from "./ProgressiveBlur";

const LINES = Array.from({ length: 12 }, (_, index) => `Scrolling row ${index + 1}`);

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
          Top blur
        </Button>
        <Button
          variant={edge === "bottom" ? "tonal" : "ghost"}
          size="sm"
          aria-pressed={edge === "bottom"}
          onClick={() => setEdge("bottom")}
        >
          Bottom blur
        </Button>
      </div>
      <div className="relative h-52 overflow-hidden rounded-lg border border-border-default bg-surface-default">
        <div className="flex h-full flex-col gap-3 overflow-y-auto p-4 pt-16 pb-16 text-body-md text-content-primary">
          {LINES.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <ProgressiveBlur edge={edge} />
      </div>
    </div>
  );
};
