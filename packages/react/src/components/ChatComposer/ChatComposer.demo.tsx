"use client";

import { useState } from "react";
import { ChatComposer } from "./ChatComposer";

export const Composer = () => {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState([{ id: "brief", label: "brief.pdf" }]);

  return (
    <ChatComposer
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
    <ChatComposer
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
