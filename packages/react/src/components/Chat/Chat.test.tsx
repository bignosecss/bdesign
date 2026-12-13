import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "../Button/Button";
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

afterEach(() => {
  vi.useRealTimers();
});

function ComposerHarness({ onSubmit }: { onSubmit?: () => void }) {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState([{ id: "brief", label: "brief.pdf" }]);

  return (
    <ChatComposer
      label="Message"
      value={value}
      onValueChange={setValue}
      onSubmit={() => {
        onSubmit?.();
        setValue("");
      }}
      attachments={attachments}
      onRemoveAttachment={(id) =>
        setAttachments((current) => current.filter((item) => item.id !== id))
      }
    />
  );
}

function ArtifactHarness() {
  const [open, setOpen] = useState(false);
  const ref = useRef<ChatArtifactPanelHandle>(null);

  return (
    <div>
      <Button onClick={() => ref.current?.requestOpen(true, { focus: true })}>Open artifact</Button>
      <ChatArtifactPanel
        ref={ref}
        open={open}
        onOpenChange={setOpen}
        label="Artifact"
        panel={<Button onClick={() => ref.current?.requestOpen(false)}>Close panel</Button>}
      >
        <p>Chat body</p>
      </ChatArtifactPanel>
    </div>
  );
}

describe("Chat", () => {
  it("renders the layout root", () => {
    render(
      <Chat data-testid="chat-root">
        <p>Conversation</p>
      </Chat>,
    );

    expect(screen.getByTestId("chat-root")).toHaveClass("flex", "min-h-0", "flex-col");
  });

  it("exposes the message list as a labelled scroll region", () => {
    render(
      <ChatMessageList label="Conversation messages">
        <ChatMessage from="assistant">Hello</ChatMessage>
      </ChatMessageList>,
    );

    const region = screen.getByRole("region", { name: "Conversation messages" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveClass("overflow-y-auto");
  });

  it("reveals Jump to latest after the reader scrolls away", () => {
    render(
      <ChatMessageList label="Conversation messages" stickToBottom>
        <ChatMessage from="assistant">Hello</ChatMessage>
      </ChatMessageList>,
    );

    const region = screen.getByRole("region", { name: "Conversation messages" });
    Object.defineProperty(region, "scrollHeight", { configurable: true, value: 400 });
    Object.defineProperty(region, "clientHeight", { configurable: true, value: 100 });
    Object.defineProperty(region, "scrollTop", { configurable: true, writable: true, value: 0 });
    const scrollTo = vi.fn();
    Object.defineProperty(region, "scrollTo", { configurable: true, value: scrollTo });

    const jump = screen.getByRole("button", { name: /jump to latest/i });
    expect(jump).toHaveAttribute("inert");

    fireEvent.scroll(region);
    expect(jump).not.toHaveAttribute("inert");

    fireEvent.click(jump);
    expect(scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ top: 400, behavior: "smooth" }),
    );
    expect(jump).toHaveAttribute("inert");
  });

  it("names every message group by sender", () => {
    render(
      <>
        <ChatMessage from="user">Question</ChatMessage>
        <ChatMessage from="assistant">Answer</ChatMessage>
        <ChatMessage from="system">Context</ChatMessage>
      </>,
    );

    expect(screen.getByRole("group", { name: "User message" })).toHaveTextContent("Question");
    expect(screen.getByRole("group", { name: "Assistant message" })).toHaveTextContent("Answer");
    expect(screen.getByRole("group", { name: "System message" })).toHaveTextContent("Context");
  });

  it("supports a controlled actions disclosure", () => {
    const { rerender } = render(
      <ChatMessage from="assistant" actions={<Button>Copy</Button>} actionsOpen={false}>
        Answer
      </ChatMessage>,
    );

    const actions = screen.getByRole("button", { name: "Copy" }).parentElement;
    expect(actions).toHaveAttribute("inert");

    rerender(
      <ChatMessage from="assistant" actions={<Button>Copy</Button>} actionsOpen>
        Answer
      </ChatMessage>,
    );
    expect(actions).not.toHaveAttribute("inert");
  });

  it("keeps message actions inert until hover or keyboard focus", async () => {
    render(
      <ChatMessage from="assistant" actions={<Button>Copy</Button>} label="Assistant answer">
        Battery life is the strongest angle.
      </ChatMessage>,
    );

    const group = screen.getByRole("group", { name: "Assistant answer" });
    const actions = screen.getByRole("button", { name: "Copy" }).parentElement;
    expect(actions).toHaveAttribute("inert");

    await userEvent.hover(group);
    expect(actions).not.toHaveAttribute("inert");
    await userEvent.unhover(group);
    expect(actions).toHaveAttribute("inert");

    await userEvent.tab();
    expect(group).toHaveFocus();
    expect(actions).not.toHaveAttribute("inert");
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Copy" })).toHaveFocus();
  });

  it("keeps partial text and offers retry on error", async () => {
    const onRetry = vi.fn();
    render(
      <ChatMessage from="assistant" state="error" onRetry={onRetry}>
        Battery life is the strongest angle.
      </ChatMessage>,
    );

    expect(screen.getByText("Battery life is the strongest angle.")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Response failed");
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("submits the composer with Enter and removes attachments", async () => {
    const onSubmit = vi.fn();
    render(<ComposerHarness onSubmit={onSubmit} />);

    const input = screen.getByLabelText("Message");
    await userEvent.type(input, "Summarize the research{enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(input).toHaveValue("");

    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toHaveAttribute("aria-label", "Send");
    expect(send.textContent).toBe("");

    await userEvent.click(screen.getByRole("button", { name: "Remove brief.pdf" }));
    expect(screen.queryByRole("button", { name: "Remove brief.pdf" })).not.toBeInTheDocument();
  });

  it("calls stop when the composer is generating", async () => {
    const onStop = vi.fn();

    function GeneratingHarness() {
      const [value, setValue] = useState("Draft");
      return (
        <ChatComposer
          label="Message"
          value={value}
          onValueChange={setValue}
          onSubmit={() => {}}
          onStop={onStop}
          state="generating"
        />
      );
    }

    render(<GeneratingHarness />);
    await userEvent.click(screen.getByRole("button", { name: "Stop generating" }));
    expect(onStop).toHaveBeenCalledOnce();
  });

  it("renders the citation as a full-radius pill with a source card", async () => {
    render(
      <ChatCitation
        label="Source 1: wrenfield.com"
        domain="wrenfield.com"
        title="E-bike battery life and health"
        open
        onOpenChange={() => {}}
      >
        1
      </ChatCitation>,
    );

    const trigger = screen.getByRole("button", { name: "Source 1: wrenfield.com" });
    expect(trigger.className).toContain("rounded-full");
    expect(trigger).toHaveTextContent("1");

    const card = await screen.findByRole("tooltip");
    expect(card).toHaveTextContent("wrenfield.com");
    expect(card).toHaveTextContent("E-bike battery life and health");
    expect(card.className).toContain("shadow-overlay");
  });

  it("toggles a tool call with the keyboard and removes the panel when closed", async () => {
    render(
      <ChatToolCall title="Searched the web" status="done" meta="12 results">
        <p>Three sources</p>
      </ChatToolCall>,
    );

    const trigger = screen.getByRole("button", { name: /Searched the web/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Three sources")).not.toBeInTheDocument();

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Three sources")).toBeInTheDocument();

    await userEvent.keyboard(" ");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(screen.queryByText("Three sources")).not.toBeInTheDocument());
  });

  it("renders the tool timeline as an ordered rail", () => {
    render(
      <ChatToolTimeline
        label="Tool activity"
        heading="Running 2 tools"
        items={[
          { id: "one", title: "Searching", status: "done" },
          { id: "two", title: "Reading", status: "running" },
        ]}
      />,
    );

    expect(screen.getByText("Running 2 tools")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Tool activity" });
    expect(list.tagName).toBe("OL");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Searching").closest("li")).toHaveAttribute("data-status", "done");
  });

  it("resolves an approval into a status message", async () => {
    const onAllow = vi.fn();
    const onDeny = vi.fn();
    const { rerender } = render(
      <ChatApproval title="Publish 3 drafts?" onAllow={onAllow} onDeny={onDeny} />,
    );

    expect(screen.getByRole("group", { name: "Publish 3 drafts?" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Publish 3 drafts?" }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Allow" }));
    expect(onAllow).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Deny" }));
    expect(onDeny).toHaveBeenCalledOnce();

    rerender(
      <ChatApproval
        title="Publish 3 drafts?"
        result="approved"
        onAllow={onAllow}
        onDeny={onDeny}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Approved");
    expect(screen.queryByRole("button", { name: "Allow" })).not.toBeInTheDocument();
  });

  it("renders every status variant with a required word", () => {
    const { rerender } = render(<ChatStatus variant="dots" label="Thinking" />);
    expect(screen.getByRole("status")).toHaveTextContent("Thinking");

    rerender(<ChatStatus variant="shimmer" label="Thinking" />);
    expect(screen.getByRole("status")).toHaveTextContent("Thinking");

    rerender(<ChatStatus variant="ticker" label="Working 3s" state="working" />);
    expect(screen.getByRole("status")).toHaveTextContent("Working 3s");

    rerender(<ChatStatus variant="ticker" label="Worked for 12s" state="done" />);
    expect(screen.getByRole("status")).toHaveTextContent("Worked for 12s");

    rerender(<ChatStatus variant="phase" label="Reading 3 sources" />);
    expect(screen.getByRole("status")).toHaveTextContent("Reading 3 sources");
  });

  it("fades new blocks, shows the caret only while streaming, and flashes markdown", () => {
    const { container, rerender } = render(
      <ChatStreamingText variant="fade" blocks={["First block", "Second block"]} />,
    );
    expect(screen.getAllByText(/block/)).toHaveLength(2);
    expect(container.querySelectorAll("p")).toHaveLength(2);

    rerender(<ChatStreamingText variant="caret" text="Streaming text" streaming />);
    expect(container.querySelector("[data-chat-caret]")).not.toBeNull();
    rerender(<ChatStreamingText variant="caret" text="Streaming text" streaming={false} />);
    expect(container.querySelector("[data-chat-caret]")).toBeNull();

    rerender(
      <ChatStreamingText
        variant="markdown"
        segments={[
          { id: "lead", content: "The angle is " },
          { id: "commit", content: "battery life", emphasis: true },
        ]}
      />,
    );
    expect(container.querySelector("strong")).toHaveTextContent("battery life");
  });

  it("reveals typewriter text at the tokenized cadence", async () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { container } = render(
      <ChatStreamingText variant="typewriter" text="abc" onComplete={onComplete} />,
    );

    expect(container.textContent).toBe("");
    for (let step = 0; step < 3; step += 1) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(45);
      });
    }
    expect(container.textContent).toBe("abc");
    expect(onComplete).toHaveBeenCalled();
  });

  it("moves the artifact panel in and out and keeps closed content inert", async () => {
    render(<ArtifactHarness />);

    const panel = document.querySelector("[data-chat-artifact-panel]");
    expect(panel).toHaveAttribute("aria-hidden", "true");
    expect(panel).toHaveAttribute("inert");

    await userEvent.click(screen.getByRole("button", { name: "Open artifact" }));
    expect(panel).toHaveAttribute("aria-hidden", "false");
    expect(panel).not.toHaveAttribute("inert");
    expect(panel).toHaveFocus();

    await userEvent.click(screen.getByRole("button", { name: "Close panel" }));
    expect(panel).toHaveAttribute("aria-hidden", "true");
    expect(panel).toHaveAttribute("inert");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Chat>
        <ChatMessageList label="Conversation" className="h-48">
          <ChatMessage from="user">Question</ChatMessage>
          <ChatMessage
            from="assistant"
            actions={<Button size="sm">Copy</Button>}
            label="Assistant answer"
          >
            Answer
          </ChatMessage>
          <ChatMessage from="assistant" state="error" onRetry={() => {}}>
            Partial answer
          </ChatMessage>
        </ChatMessageList>
        <ChatComposer label="Message" value="" onValueChange={() => {}} onSubmit={() => {}} />
        <ChatToolCall title="Searched the web" status="done">
          Sources
        </ChatToolCall>
        <ChatToolTimeline
          label="Tool activity"
          items={[{ id: "one", title: "Searching", status: "running" }]}
        />
        <ChatApproval title="Publish drafts?" onAllow={() => {}} onDeny={() => {}} />
        <ChatStatus variant="dots" label="Thinking" />
      </Chat>,
    );

    await expectNoA11yViolations(container);
  });

  it("has no serious accessibility violations with the citation card open", async () => {
    render(
      <ChatCitation
        label="Source 1: wrenfield.com"
        domain="wrenfield.com"
        title="E-bike battery life and health"
        open
        onOpenChange={() => {}}
      >
        1
      </ChatCitation>,
    );

    await screen.findByRole("tooltip");
    await expectNoA11yViolations(document.body);
  });
});
