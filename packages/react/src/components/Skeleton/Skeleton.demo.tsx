"use client";

import { useState, type ReactNode } from "react";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { Skeleton } from "./Skeleton";

function SkeletonPlayback({ children }: { children: ReactNode }) {
  const [playing, setPlaying] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3" data-playing={playing}>
      <Text as="p" size="caption" tone="secondary">
        Loading content
      </Text>
      {children}
      <Button
        variant="outlined"
        size="sm"
        className="self-start"
        onClick={() => setPlaying((current) => !current)}
      >
        {playing ? "Pause shimmer" : "Play shimmer"}
      </Button>
    </div>
  );
}

export const TextLines = () => (
  <SkeletonPlayback>
    <div className="flex flex-col gap-2">
      <Skeleton variant="text" className="w-full" />
      <Skeleton variant="text" className="w-10/12" />
      <Skeleton variant="text" className="w-3/4" />
      <Skeleton variant="text" className="w-2/5" />
    </div>
  </SkeletonPlayback>
);

export const Block = () => (
  <SkeletonPlayback>
    <Skeleton variant="block" className="h-24 w-full" />
  </SkeletonPlayback>
);

export const Circle = () => (
  <SkeletonPlayback>
    <div className="flex items-center gap-3">
      <Skeleton variant="circle" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton variant="text" className="w-1/3" />
        <Skeleton variant="text" className="w-2/3" />
      </div>
    </div>
  </SkeletonPlayback>
);

export const Composition = () => (
  <SkeletonPlayback>
    <div className="flex w-full flex-col gap-3 rounded-lg border border-border-default bg-surface-default p-4">
      <div className="flex items-center gap-3">
        <Skeleton variant="circle" className="size-10" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton variant="text" className="w-2/5" />
          <Skeleton variant="text" className="w-1/4" />
        </div>
      </div>
      <Skeleton variant="block" className="h-16" />
      <Skeleton variant="text" className="w-full" />
      <Skeleton variant="text" className="w-3/4" />
    </div>
  </SkeletonPlayback>
);
