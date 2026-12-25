"use client";

import { Progress } from "./Progress";

export const Bar = () => <Progress value={64} label="Indexing 25 sources" className="max-w-sm" />;

export const Ring = () => (
  <Progress value={64} label="Indexing 25 sources" variant="ring" className="max-w-xs" />
);

export const Complete = () => (
  <div className="flex w-full max-w-sm flex-col gap-4">
    <Progress value={100} label="Uploading brief.pdf" />
    <Progress value={100} label="Uploading brief.pdf" variant="ring" />
  </div>
);

export const Clamped = () => (
  <Progress value={140} max={100} label="Clamped to the maximum" className="max-w-sm" />
);
