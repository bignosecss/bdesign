"use client";

import { useRef, useState } from "react";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { ArtifactPanel as ArtifactPanelRoot, type ArtifactPanelHandle } from "./ArtifactPanel";

export const ArtifactPanel = () => {
  const [open, setOpen] = useState(true);
  const panelRef = useRef<ArtifactPanelHandle>(null);

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <ArtifactPanelRoot
        ref={panelRef}
        open={open}
        onOpenChange={setOpen}
        label="Artifact"
        className="h-48"
        panel={
          <div className="flex flex-col gap-2">
            <Text size="label-sm">25 New Blogs</Text>
            <Text size="caption" tone="secondary">
              Drafts grouped by search intent.
            </Text>
            <div className="flex flex-col gap-2">
              <span className="h-2 w-11/12 rounded-full bg-border-default" />
              <span className="h-2 w-3/4 rounded-full bg-border-default" />
              <span className="h-2 w-4/5 rounded-full bg-border-default" />
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-2 p-3">
          <Text size="label-sm">Battery life and health</Text>
          <Text size="body-sm" tone="secondary">
            Battery life is now the strongest angle for Wrenfield. I drafted 25 blog topics from the
            top cited videos.
          </Text>
        </div>
      </ArtifactPanelRoot>
      <Button
        variant="outlined"
        size="sm"
        className="self-start"
        onClick={() => panelRef.current?.requestOpen(!open, { focus: true })}
      >
        {open ? "Close panel" : "Open artifact"}
      </Button>
    </div>
  );
};
