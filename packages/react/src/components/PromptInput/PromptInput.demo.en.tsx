"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { Menu } from "../Menu/Menu";
import { Text } from "../Text/Text";
import { PromptInput, type PromptInputAttachment } from "./PromptInput";

function PaperclipIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M11.5 4.5l-5.6 5.6a1.8 1.8 0 1 0 2.6 2.6l5.6-5.6a3.2 3.2 0 0 0-4.5-4.5L4.2 8.5" />
    </svg>
  );
}

const FILES: PromptInputAttachment[] = [
  { id: "brief", label: "brief.pdf" },
  { id: "notes", label: "notes.md" },
  { id: "data", label: "data.csv" },
];

const MODELS = ["Wrenfield 2", "Wrenfield 1"];
const EFFORTS = ["Low", "Medium", "High"];

export const Composer = () => {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([
    { id: "brief", label: "brief.pdf" },
  ]);
  const [sent, setSent] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <PromptInput
        label="Message"
        value={value}
        onValueChange={setValue}
        onSubmit={() => {
          setSent(value.trim() || "attachment only");
          setValue("");
          setAttachments([]);
        }}
        attachments={attachments}
        onRemoveAttachment={(id) =>
          setAttachments((current) => current.filter((item) => item.id !== id))
        }
      />
      <Text as="p" size="body-sm" tone="secondary" role="status">
        {sent ? `Sent: ${sent}` : "An attachment can be sent without text."}
      </Text>
    </div>
  );
};

export const ComposerGenerating = () => {
  const [value, setValue] = useState("Summarize the battery research");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([
    { id: "brief", label: "brief.pdf" },
  ]);
  const [generating, setGenerating] = useState(true);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <PromptInput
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
      <Text as="p" size="body-sm" tone="secondary">
        {generating ? "Generating: press Stop to return to idle." : "Stopped: Send is back."}
      </Text>
    </div>
  );
};

export const ComposerToolbar = () => {
  const [value, setValue] = useState("");
  const [model, setModel] = useState(MODELS[0]);
  const [effort, setEffort] = useState(EFFORTS[1]);
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([]);
  const [sent, setSent] = useState<string | null>(null);

  const attach = () => {
    const next = FILES.find((file) => !attachments.some((item) => item.id === file.id));
    if (next) setAttachments((current) => [...current, next]);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <PromptInput
        label="Message"
        placeholder="Ask a question or describe a change…"
        submitLabel="Send"
        stopLabel="Stop generating"
        value={value}
        onValueChange={setValue}
        onSubmit={() => {
          setSent(`${value.trim() || "attachment only"} (${model}, ${effort})`);
          setValue("");
          setAttachments([]);
        }}
        attachments={attachments}
        onRemoveAttachment={(id) =>
          setAttachments((current) => current.filter((item) => item.id !== id))
        }
        toolbar={
          <>
            <IconButton
              label="Attach files"
              variant="ghost"
              size="sm"
              onClick={attach}
              disabled={attachments.length >= FILES.length}
            >
              <PaperclipIcon />
            </IconButton>
            <Menu>
              <Menu.Trigger render={<Button variant="ghost" size="sm" />}>
                {`Model: ${model} · Effort: ${effort}`}
              </Menu.Trigger>
              <Menu.Content aria-label="Model and effort">
                <Menu.Group>
                  <Menu.GroupLabel>Model</Menu.GroupLabel>
                  {MODELS.map((item) => (
                    <Menu.Item key={item} onClick={() => setModel(item)}>
                      {item}
                    </Menu.Item>
                  ))}
                </Menu.Group>
                <Menu.Separator />
                <Menu.Group>
                  <Menu.GroupLabel>Effort</Menu.GroupLabel>
                  {EFFORTS.map((item) => (
                    <Menu.Item key={item} onClick={() => setEffort(item)}>
                      {item}
                    </Menu.Item>
                  ))}
                </Menu.Group>
              </Menu.Content>
            </Menu>
          </>
        }
      />
      <Text as="p" size="body-sm" tone="secondary" role="status">
        {sent
          ? `Sent: ${sent}`
          : "Toolbar controls sit left of Send; attachments can be sent without text."}
      </Text>
    </div>
  );
};

export const ComposerError = () => {
  const [value, setValue] = useState("Summarize the release notes");
  const [error, setError] = useState<string | undefined>(
    "The message could not be sent. Try again.",
  );

  return (
    <div className="w-full max-w-md">
      <PromptInput
        label="Message"
        value={value}
        onValueChange={(next) => {
          setValue(next);
          setError(undefined);
        }}
        onSubmit={() => setError("The message could not be sent. Try again.")}
        error={error}
      />
    </div>
  );
};

export const ComposerDisabled = () => (
  <div className="w-full max-w-md">
    <PromptInput
      label="Message"
      value="Summarize the release notes"
      onValueChange={() => {}}
      onSubmit={() => {}}
      disabled
    />
  </div>
);
