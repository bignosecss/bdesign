"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button } from "../Button/Button";
import { ChatMessageRail, type ChatMessageRailItem } from "../ChatMessageRail/ChatMessageRail";
import { Text } from "../Text/Text";
import {
  Chat,
  ChatApproval,
  ChatArtifactPanel,
  ChatCitation,
  ChatComposer,
  ChatMessage,
  ChatMessageList,
  ChatStatus,
  ChatStreamingText,
  ChatToolCall,
  ChatToolTimeline,
  type ChatArtifactPanelHandle,
} from "./Chat";

function DemoPlayback({ children }: { children: ReactNode }) {
  const [playing, setPlaying] = useState(true);
  return (
    <div className="flex w-full flex-col gap-3" data-playing={playing}>
      {children}
      <Button
        variant="outlined"
        size="sm"
        className="self-start"
        onClick={() => setPlaying((current) => !current)}
      >
        {playing ? "Pause animations" : "Play animations"}
      </Button>
    </div>
  );
}

export const Conversation = () => {
  const [value, setValue] = useState("Summarize the battery research");

  return (
    <Chat className="w-full max-w-md">
      <ChatMessageList label="Conversation" className="h-64">
        <ChatMessage from="user">What is the strongest angle for Wrenfield?</ChatMessage>
        <ChatMessage
          from="assistant"
          actions={
            <>
              <Button variant="text" size="xs">
                Copy
              </Button>
              <Button variant="text" size="xs">
                Retry
              </Button>
              <Button variant="text" size="xs">
                Good
              </Button>
            </>
          }
        >
          Battery life is the strongest angle. I drafted three ads around it.
        </ChatMessage>
        <ChatMessage from="assistant" state="streaming">
          Prompt volumes exceed 5,000 a week
        </ChatMessage>
      </ChatMessageList>
      <ChatComposer
        label="Message"
        value={value}
        onValueChange={setValue}
        onSubmit={() => setValue("")}
      />
    </Chat>
  );
};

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

export const Citations = () => (
  <p className="max-w-md text-body-sm leading-6 text-content-primary">
    Battery life{" "}
    <ChatCitation
      label="Source 1: wrenfield.com"
      domain="wrenfield.com"
      title="E-bike battery life and health: the 2026 buyer guide"
    >
      1
    </ChatCitation>{" "}
    is the strongest angle for Wrenfield.
  </p>
);

export const ToolCalls = () => (
  <div className="flex w-full max-w-md flex-col gap-2">
    <ChatToolCall title="Searched the web" status="done" meta="12 results" defaultOpen>
      <ul className="flex flex-col gap-2">
        <li>
          <b className="font-medium text-content-primary">wrenfield.com</b> — Battery life guide
        </li>
        <li>
          <b className="font-medium text-content-primary">ebike-review.com</b> — Range in cold
          weather
        </li>
        <li>
          <b className="font-medium text-content-primary">reddit.com</b> — r/ebikes battery thread
        </li>
      </ul>
    </ChatToolCall>
    <ChatToolCall title="Scrubbing YouTube videos" status="running" meta="3 sources" />
  </div>
);

export const ToolTimeline = () => (
  <DemoPlayback>
    <ChatToolTimeline
      label="Tool activity"
      heading="Running 2 tools"
      className="max-w-md"
      items={[
        { id: "brainstorm", title: "Brainstorm capabilities", status: "done" },
        { id: "youtube", title: "Scrubbing YouTube videos", status: "running" },
        { id: "draft", title: "Writing capabilities", status: "queued" },
      ]}
    />
  </DemoPlayback>
);

export const Approval = () => {
  const [result, setResult] = useState<"idle" | "approved" | "denied">("idle");

  return (
    <ChatApproval
      title="Publish 3 drafts to Wrenfield?"
      description="This makes them public on your blog and newsletter."
      result={result}
      onAllow={() => setResult("approved")}
      onDeny={() => setResult("denied")}
    />
  );
};

export const Status = () => (
  <DemoPlayback>
    <div className="flex flex-col gap-3">
      <ChatStatus variant="dots" label="Assistant is thinking" />
      <ChatStatus variant="shimmer" label="Thinking about your request…" />
      <ChatStatus variant="ticker" label="Working 3s" state="working" />
      <ChatStatus variant="phase" label="Reading 3 sources" state="working" />
      <ChatStatus variant="ticker" label="Worked for 12s" state="done" />
      <ChatStatus variant="phase" label="The request failed" state="error" />
    </div>
  </DemoPlayback>
);

export const Streaming = () => (
  <div className="flex w-full max-w-md flex-col gap-4">
    <ChatStreamingText
      variant="fade"
      blocks={[
        "Based on your marketing meeting, I noticed that battery life is a major focus for the SEO team.",
        "Prompt volumes exceed 5,000 a week, so it is a good one to focus on.",
      ]}
    />
    <ChatStreamingText variant="caret" text="I pulled the top 25 videos" streaming />
    <ChatStreamingText variant="typewriter" text="I can help with that. Let me pull the numbers." />
    <ChatStreamingText
      variant="markdown"
      segments={[
        { id: "lead", content: "The strongest angle is " },
        { id: "commit", content: "battery life", emphasis: true },
        { id: "tail", content: " — it drives 40% of buyer questions." },
      ]}
    />
  </div>
);

export const ArtifactPanel = () => {
  const [open, setOpen] = useState(true);
  const panelRef = useRef<ChatArtifactPanelHandle>(null);

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <ChatArtifactPanel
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
      </ChatArtifactPanel>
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

export const StickToBottom = () => (
  <ChatMessageList
    label="Conversation messages"
    stickToBottom
    className="h-56 w-full max-w-md rounded-lg border border-border-default bg-surface-default"
  >
    {[
      "I pulled the top 25 videos cited for this topic.",
      "Three of them are from the same channel.",
      "Draft 1: Do e-bike batteries lose range in cold weather?",
      "Draft 2: How long should a charge really last?",
      "Draft 3: Five habits that quietly drain your battery.",
      "I grouped them by search intent.",
      "Informational queries dominate the set.",
      "Commercial queries are a smaller but warmer segment.",
    ].map((line, index) => (
      <ChatMessage key={line} from={index % 3 === 0 ? "user" : "assistant"}>
        {line}
      </ChatMessage>
    ))}
  </ChatMessageList>
);

const RAIL_DEMO_ITEMS: ChatMessageRailItem[] = [
  {
    id: "research",
    user: "Map the battery research",
    assistant: "25 cited videos, grouped by intent.",
  },
  { id: "angle", user: "Which angle is strongest?", assistant: "Battery life in cold weather." },
  {
    id: "drafts",
    user: "Draft three post ideas",
    assistant: "Cold weather, charge length, drain habits.",
  },
  {
    id: "intent",
    user: "Informational or commercial?",
    assistant: "Mostly informational, with a warm commercial tail.",
  },
];

export const MessageRail = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="relative h-64 w-full max-w-md rounded-lg border border-border-default bg-surface-default">
      <ChatMessageList label="Message rail demo" className="h-full rounded-lg ps-20">
        {RAIL_DEMO_ITEMS.map((item) => (
          <div key={item.id} className="flex flex-col gap-3">
            <ChatMessage from="user">{item.user}</ChatMessage>
            <ChatMessage from="assistant">{item.assistant}</ChatMessage>
          </div>
        ))}
      </ChatMessageList>
      <ChatMessageRail
        label="Message minimap"
        items={RAIL_DEMO_ITEMS}
        activeIndex={activeIndex}
        onJump={(item) => setActiveIndex(RAIL_DEMO_ITEMS.indexOf(item))}
      />
    </div>
  );
};
