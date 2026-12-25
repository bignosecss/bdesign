"use client";

import { useState } from "react";
import { PromptInput } from "./PromptInput";

export const Composer = () => {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState([{ id: "brief", label: "brief.pdf" }]);

  return (
    <PromptInput
      className="max-w-md"
      label="Message"
      value={value}
      onValueChange={setValue}
      onSubmit={() => setValue("")}
      attachments={attachments}
      onRemoveAttachment={(id) =>
        setAttachments((current) => current.filter((item) => item.id !== id))
      }
    />
  );
};

export const ComposerGenerating = () => {
  const [value, setValue] = useState("Summarize the battery research");
  const [attachments, setAttachments] = useState([{ id: "brief", label: "brief.pdf" }]);
  const [generating, setGenerating] = useState(true);

  return (
    <PromptInput
      className="max-w-md"
      label="Message"
      value={value}
      onValueChange={setValue}
      onSubmit={() => setGenerating(true)}
      onStop={() => setGenerating(false)}
      state={generating ? "generating" : "idle"}
      attachments={attachments}
      onRemoveAttachment={(id) =>
        setAttachments((current) => current.filter((item) => item.id !== id))
      }
    />
  );
};
