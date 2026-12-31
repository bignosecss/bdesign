"use client";

import { useRef, useState } from "react";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuGroup,
  MenuGroupLabel,
  MenuSeparator,
} from "../Menu/Menu";
import { Text } from "../Text/Text";
import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltip/Tooltip";
import { PromptInput, type PromptInputAttachment, type PromptInputQueuedItem } from "./PromptInput";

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
    <div className="flex w-full max-w-2xl flex-col gap-2">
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
          <Tooltip>
            <TooltipTrigger
              disabled={attachments.length >= FILES.length}
              render={
                <IconButton
                  label="Attach files"
                  variant="ghost"
                  size="sm"
                  className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                  onClick={attach}
                  disabled={attachments.length >= FILES.length}
                />
              }
            >
              <PaperclipIcon />
            </TooltipTrigger>
            <TooltipContent>Attach files</TooltipContent>
          </Tooltip>
        }
        toolbarEnd={
          <>
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                  />
                }
              >
                {`Model: ${model} · Effort: ${effort}`}
              </MenuTrigger>
              <MenuContent aria-label="Model and effort">
                <MenuGroup>
                  <MenuGroupLabel>Model</MenuGroupLabel>
                  {MODELS.map((item) => (
                    <MenuItem key={item} onClick={() => setModel(item)}>
                      {item}
                    </MenuItem>
                  ))}
                </MenuGroup>
                <MenuSeparator />
                <MenuGroup>
                  <MenuGroupLabel>Effort</MenuGroupLabel>
                  {EFFORTS.map((item) => (
                    <MenuItem key={item} onClick={() => setEffort(item)}>
                      {item}
                    </MenuItem>
                  ))}
                </MenuGroup>
              </MenuContent>
            </Menu>
          </>
        }
      />
      <Text as="p" size="body-sm" tone="secondary" role="status">
        {sent
          ? `Sent: ${sent}`
          : "Attachments sit left in toolbar; model controls sit right before Send."}
      </Text>
    </div>
  );
};

export const ComposerQueue = () => {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([]);
  const [generating, setGenerating] = useState(true);
  const [queued, setQueued] = useState<PromptInputQueuedItem[]>([
    {
      id: "queued-brief",
      text: "Compare the battery claim with the launch brief",
      attachments: [{ id: "brief", label: "brief.pdf" }],
    },
  ]);
  const [status, setStatus] = useState<string | null>(null);
  const nextId = useRef(1);

  const attach = () => {
    const next = FILES.find((file) => !attachments.some((item) => item.id === file.id));
    if (next) setAttachments((current) => [...current, next]);
  };

  const queue = () => {
    const text = value.trim();
    if (!text && attachments.length === 0) return;
    const item: PromptInputQueuedItem = {
      id: `queued-${nextId.current++}`,
      text,
      attachments: attachments.length > 0 ? attachments : undefined,
    };
    setQueued((current) => [...current, item]);
    setValue("");
    setAttachments([]);
    setStatus(`Queued: ${text || "attachment only"}`);
  };

  const edit = (id: string) => {
    const item = queued.find((entry) => entry.id === id);
    if (!item) return;
    setValue(item.text);
    setAttachments(item.attachments ?? []);
    setQueued((current) => current.filter((entry) => entry.id !== id));
    setStatus(`Editing: ${item.text || "attachment only"}`);
  };

  const steer = (id: string) => {
    const item = queued.find((entry) => entry.id === id);
    if (!item) return;
    setQueued((current) => current.filter((entry) => entry.id !== id));
    setStatus(`Steered: ${item.text || "attachment only"}`);
  };

  const remove = (id: string) => {
    setQueued((current) => current.filter((entry) => entry.id !== id));
    setStatus("Removed a queued message.");
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <PromptInput
        label="Message"
        placeholder="Queue a follow-up while generating…"
        value={value}
        onValueChange={setValue}
        onSubmit={() => {
          setStatus(`Sent: ${value.trim() || "attachment only"}`);
          setValue("");
          setAttachments([]);
          setGenerating(true);
        }}
        onStop={() => {
          setGenerating(false);
          setStatus("Stopped generating.");
        }}
        state={generating ? "generating" : "idle"}
        attachments={attachments}
        onRemoveAttachment={(id) =>
          setAttachments((current) => current.filter((item) => item.id !== id))
        }
        queued={queued}
        onQueueAdd={queue}
        onQueueEdit={edit}
        onQueueSteer={steer}
        onQueueRemove={remove}
        toolbar={
          <Tooltip>
            <TooltipTrigger
              disabled={attachments.length >= FILES.length}
              render={
                <IconButton
                  label="Attach files"
                  variant="ghost"
                  size="sm"
                  className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                  onClick={attach}
                  disabled={attachments.length >= FILES.length}
                />
              }
            >
              <PaperclipIcon />
            </TooltipTrigger>
            <TooltipContent>Attach files</TooltipContent>
          </Tooltip>
        }
      />
      <Text as="p" size="body-sm" tone="secondary" role="status">
        {status ??
          (generating
            ? "Type a follow-up and press Enter to queue it while generating."
            : "Stopped: Send is back.")}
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
