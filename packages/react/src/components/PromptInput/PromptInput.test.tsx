import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { PromptInput, type PromptInputAttachment, type PromptInputQueuedItem } from "./PromptInput";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function ComposerHarness({
  onSubmit,
  onStop,
  initialAttachments = [{ id: "brief", label: "brief.pdf" }],
  state,
  toolbar,
  toolbarEnd,
  error,
  disabled,
  keyboardHint,
}: {
  onSubmit?: () => void;
  onStop?: () => void;
  initialAttachments?: PromptInputAttachment[];
  state?: "idle" | "generating";
  toolbar?: ReactNode;
  toolbarEnd?: ReactNode;
  error?: string;
  disabled?: boolean;
  keyboardHint?: string;
}) {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState(initialAttachments);

  return (
    <PromptInput
      label="Message"
      value={value}
      onValueChange={setValue}
      onSubmit={() => {
        onSubmit?.();
        setValue("");
      }}
      onStop={onStop}
      state={state}
      attachments={attachments}
      onRemoveAttachment={(id) =>
        setAttachments((current) => current.filter((item) => item.id !== id))
      }
      toolbar={toolbar}
      toolbarEnd={toolbarEnd}
      error={error}
      disabled={disabled}
      keyboardHint={keyboardHint}
    />
  );
}

function DraftHarness({
  onSubmit,
  onStop,
  state = "idle",
  initialAttachments = [],
}: {
  onSubmit: () => void;
  onStop?: () => void;
  state?: "idle" | "generating";
  initialAttachments?: PromptInputAttachment[];
}) {
  const [value, setValue] = useState("");
  return (
    <PromptInput
      label="Message"
      value={value}
      onValueChange={setValue}
      onSubmit={() => {
        onSubmit();
        setValue("");
      }}
      onStop={onStop}
      state={state}
      attachments={initialAttachments}
    />
  );
}

function QueueHarness({
  onSubmit = () => {},
  onStop = () => {},
  onQueueAdd,
  onQueueEdit,
  onQueueSteer,
  onQueueRemove,
  initialValue = "Follow up",
  initialAttachments = [],
  queued,
  queueLabel,
  steerLabel,
  editLabel,
  removeLabel,
  queuedAddLabel,
}: {
  onSubmit?: () => void;
  onStop?: () => void;
  onQueueAdd?: () => void;
  onQueueEdit?: (id: string) => void;
  onQueueSteer?: (id: string) => void;
  onQueueRemove?: (id: string) => void;
  initialValue?: string;
  initialAttachments?: PromptInputAttachment[];
  queued?: readonly PromptInputQueuedItem[];
  queueLabel?: string;
  steerLabel?: string;
  editLabel?: string;
  removeLabel?: string;
  queuedAddLabel?: string;
}) {
  const [value, setValue] = useState(initialValue);
  const [attachments, setAttachments] = useState(initialAttachments);

  return (
    <PromptInput
      label="Message"
      value={value}
      onValueChange={setValue}
      onSubmit={onSubmit}
      onStop={onStop}
      state="generating"
      attachments={attachments}
      onRemoveAttachment={(id) =>
        setAttachments((current) => current.filter((item) => item.id !== id))
      }
      queued={queued}
      onQueueAdd={onQueueAdd}
      onQueueEdit={onQueueEdit}
      onQueueSteer={onQueueSteer}
      onQueueRemove={onQueueRemove}
      queueLabel={queueLabel}
      steerLabel={steerLabel}
      editLabel={editLabel}
      removeLabel={removeLabel}
      queuedAddLabel={queuedAddLabel}
    />
  );
}

describe("PromptInput", () => {
  it("submits the composer with Enter, clears the textarea and keeps focus", async () => {
    const onSubmit = vi.fn();
    render(<DraftHarness onSubmit={onSubmit} />);

    const input = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(input, "Summarize the research{enter}");

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
  });

  it("renders a soft rounded shell around an auto-growing borderless textarea and removes attachments", async () => {
    render(<ComposerHarness />);

    const form = screen.getByRole("textbox", { name: "Message" }).closest("form");
    const shell = form?.querySelector('[data-part="shell"]');
    const input = screen.getByRole("textbox", { name: "Message" });

    expect(shell).toHaveClass(
      "rounded-3xl",
      "border-border-control",
      "bg-surface-default",
      "px-3",
      "py-2.5",
    );
    expect(shell).not.toHaveClass("shadow-sm");
    expect(shell?.className).toContain("has-[textarea:focus-visible]:outline-2");
    expect(input.tagName).toBe("TEXTAREA");
    expect(input).toHaveClass(
      "field-sizing-content",
      "text-body-lg",
      "pointer-fine:text-body-md",
      "min-h-10",
      "pointer-coarse:min-h-14",
      "max-h-[calc(5lh+1rem)]",
      "pointer-coarse:max-h-[calc(5lh+2rem)]",
      "w-full",
      "resize-none",
      "overflow-y-auto",
      "overflow-x-hidden",
      "break-words",
    );
    expect(input.parentElement).toHaveAttribute("data-part", "input-row");
    expect(input.className).not.toContain("sm:text-body-md");
    expect(input.className).not.toMatch(/(?:^|\s)sm:text-/);
    expect(input.className).not.toContain("border");

    const remove = screen.getByRole("button", { name: "Remove brief.pdf" });
    expect(remove).toHaveClass("pointer-coarse:size-6");
    await userEvent.click(remove);
    expect(screen.queryByRole("button", { name: "Remove brief.pdf" })).not.toBeInTheDocument();
  });

  it("marks the shell as multiline when the textarea holds a newline", async () => {
    render(<DraftHarness onSubmit={() => {}} />);

    const input = screen.getByRole("textbox", { name: "Message" });
    const shell = input.closest('[data-part="shell"]');
    const mirror = shell?.querySelector('[data-part="measure"]');
    expect(input.parentElement?.parentElement).toHaveAttribute("data-part", "shell-content");
    expect(mirror).toHaveAttribute("aria-hidden", "true");
    expect(shell).not.toHaveAttribute("data-multiline");
    await userEvent.type(input, "Line one{Shift>}{Enter}{/Shift}Line two");
    expect(shell).toHaveAttribute("data-multiline", "true");
    await userEvent.clear(input);
    expect(shell).not.toHaveAttribute("data-multiline");
  });

  it("marks the textarea as scrolled so only its top edge receives the fade mask", () => {
    render(
      <PromptInput
        label="Message"
        value={"One\nTwo\nThree"}
        onValueChange={() => {}}
        onSubmit={() => {}}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Message" });
    expect(input).not.toHaveAttribute("data-scrolled");
    Object.defineProperty(input, "scrollTop", {
      configurable: true,
      writable: true,
      value: 24,
    });
    fireEvent.scroll(input);
    expect(input).toHaveAttribute("data-scrolled", "true");
    input.scrollTop = 0;
    fireEvent.scroll(input);
    expect(input).not.toHaveAttribute("data-scrolled");
  });

  it("disables Send when there is no text and no attachment", async () => {
    const onSubmit = vi.fn();
    render(<PromptInput label="Message" value="" onValueChange={() => {}} onSubmit={onSubmit} />);

    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toBeDisabled();
    expect(send).toHaveClass(
      "disabled:bg-surface-muted",
      "disabled:text-content-navigation",
      "disabled:opacity-100",
    );

    const input = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(input, "   ");
    expect(send).toBeDisabled();
    await userEvent.keyboard("{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends an attachment-only draft with Enter and with the Send button", async () => {
    const onSubmit = vi.fn();
    render(<ComposerHarness onSubmit={onSubmit} />);

    const input = screen.getByRole("textbox", { name: "Message" });
    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toBeEnabled();

    input.focus();
    await userEvent.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);

    await userEvent.click(send);
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it("inserts a newline with Shift+Enter and submits with Enter or Cmd/Ctrl+Enter", async () => {
    const onSubmit = vi.fn();
    render(<DraftHarness onSubmit={onSubmit} />);

    const input = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(input, "First line{Shift>}{Enter}{/Shift}Second line");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue("First line\nSecond line");

    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    expect(onSubmit).toHaveBeenCalledTimes(1);

    await userEvent.type(input, "Third line");
    await userEvent.keyboard("{Meta>}{Enter}{/Meta}");
    expect(onSubmit).toHaveBeenCalledTimes(2);

    await userEvent.type(input, "Fourth line{enter}");
    expect(onSubmit).toHaveBeenCalledTimes(3);
  });

  it("ignores IME composition, keyCode 229, repeated Enter and touch-keyboard Enter", () => {
    const onSubmit = vi.fn();
    render(
      <PromptInput label="Message" value="Draft" onValueChange={() => {}} onSubmit={onSubmit} />,
    );

    const input = screen.getByRole("textbox", { name: "Message" });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter", isComposing: true });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter", keyCode: 229 });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter", repeat: true });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("keeps the textarea editable while generating and never submits on Enter", async () => {
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    render(
      <DraftHarness
        onSubmit={onSubmit}
        onStop={onStop}
        state="generating"
        initialAttachments={[{ id: "brief", label: "brief.pdf" }]}
      />,
    );

    const form = screen.getByRole("textbox", { name: "Message" }).closest("form");
    const input = screen.getByRole("textbox", { name: "Message" });
    expect(form).toHaveAttribute("aria-busy", "true");
    expect(input).toBeEnabled();

    const stop = screen.getByRole("button", { name: "Stop generating" });
    expect(stop).toHaveAttribute("aria-label", "Stop generating");
    expect(stop.textContent).toBe("");

    await userEvent.type(input, "Continue{enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue("Continue\n");

    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.click(stop);
    expect(onStop).toHaveBeenCalledOnce();
  });

  it("queues the draft on Enter while generating and leaves clearing to the caller", async () => {
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    const onQueueAdd = vi.fn();
    render(
      <QueueHarness
        initialValue="Follow up"
        onSubmit={onSubmit}
        onStop={onStop}
        onQueueAdd={onQueueAdd}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(input, "{enter}");

    expect(onQueueAdd).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onStop).not.toHaveBeenCalled();
    expect(input).toHaveValue("Follow up");
    expect(screen.getByRole("button", { name: "Stop generating" })).toBeEnabled();
    const queueHint = screen.getByText("Press Enter to queue the next message while generating.");
    expect(input.getAttribute("aria-describedby")).toContain(queueHint.id);
  });

  it("queues an attachment-only draft on Enter while generating", () => {
    const onQueueAdd = vi.fn();
    render(
      <QueueHarness
        initialValue=""
        initialAttachments={[{ id: "brief", label: "brief.pdf" }]}
        onQueueAdd={onQueueAdd}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Message" });
    input.focus();
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

    expect(onQueueAdd).toHaveBeenCalledOnce();
  });

  it("does not queue an empty or disabled draft while generating", () => {
    const onQueueAdd = vi.fn();
    const { rerender } = render(<QueueHarness initialValue="   " onQueueAdd={onQueueAdd} />);
    const input = screen.getByRole("textbox", { name: "Message" });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
    expect(onQueueAdd).not.toHaveBeenCalled();

    rerender(
      <PromptInput
        label="Message"
        value="Draft"
        onValueChange={() => {}}
        onSubmit={() => {}}
        state="generating"
        onStop={() => {}}
        onQueueAdd={onQueueAdd}
        disabled
      />,
    );
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Message" }), {
      key: "Enter",
      code: "Enter",
    });
    expect(onQueueAdd).not.toHaveBeenCalled();
  });

  it("ignores Shift+Enter, IME, repeated and touch-keyboard Enter when queueing", () => {
    const onQueueAdd = vi.fn();
    render(<QueueHarness initialValue="Follow up" onQueueAdd={onQueueAdd} />);
    const input = screen.getByRole("textbox", { name: "Message" });

    fireEvent.keyDown(input, { key: "Enter", code: "Enter", shiftKey: true });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter", isComposing: true });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter", keyCode: 229 });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter", repeat: true });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter", altKey: true });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter", ctrlKey: true });
    expect(onQueueAdd).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
    expect(onQueueAdd).toHaveBeenCalledOnce();
  });

  it("renders queued rows above the textarea with callback actions while generating", async () => {
    const onQueueEdit = vi.fn();
    const onQueueSteer = vi.fn();
    const onQueueRemove = vi.fn();
    render(
      <QueueHarness
        initialValue=""
        queued={[
          {
            id: "q1",
            text: "Check the battery numbers",
            attachments: [
              { id: "brief", label: "brief.pdf" },
              { id: "notes", label: "notes.md" },
            ],
          },
          { id: "q2", text: "Then draft the summary" },
        ]}
        onQueueEdit={onQueueEdit}
        onQueueSteer={onQueueSteer}
        onQueueRemove={onQueueRemove}
      />,
    );

    const list = screen.getByRole("list", { name: "Queued messages" });
    const input = screen.getByRole("textbox", { name: "Message" });
    expect(list.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(list).getByText("Check the battery numbers")).toHaveClass("truncate");
    expect(within(list).getByText("brief.pdf · notes.md")).toBeInTheDocument();
    expect(within(list).getByText("Then draft the summary")).toBeInTheDocument();

    const editButtons = within(list).getAllByRole("button", { name: "Edit queued message" });
    const steerButtons = within(list).getAllByRole("button", { name: "Steer" });
    const removeButtons = within(list).getAllByRole("button", { name: "Remove queued message" });
    expect(editButtons).toHaveLength(2);
    expect(steerButtons).toHaveLength(2);
    expect(removeButtons).toHaveLength(2);

    await userEvent.click(editButtons[0]!);
    expect(onQueueEdit).toHaveBeenCalledWith("q1");
    await userEvent.click(steerButtons[1]!);
    expect(onQueueSteer).toHaveBeenCalledWith("q2");
    await userEvent.click(removeButtons[0]!);
    expect(onQueueRemove).toHaveBeenCalledWith("q1");
    expect(screen.getByRole("button", { name: "Stop generating" })).toBeEnabled();
  });

  it("keeps queued row actions keyboard reachable without submitting the form", async () => {
    const onSubmit = vi.fn();
    const onQueueEdit = vi.fn();
    const onQueueSteer = vi.fn();
    const onQueueRemove = vi.fn();
    render(
      <QueueHarness
        onSubmit={onSubmit}
        queued={[{ id: "q1", text: "Check the battery numbers" }]}
        onQueueEdit={onQueueEdit}
        onQueueSteer={onQueueSteer}
        onQueueRemove={onQueueRemove}
      />,
    );

    const edit = screen.getByRole("button", { name: "Edit queued message" });
    edit.focus();
    expect(edit).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onQueueEdit).toHaveBeenCalledWith("q1");
    expect(onSubmit).not.toHaveBeenCalled();

    screen.getByRole("button", { name: "Edit queued message" }).focus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Steer" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Remove queued message" })).toHaveFocus();
  });

  it("localizes queue labels and renders no list when empty", () => {
    const { rerender } = render(
      <QueueHarness
        initialValue=""
        queued={[{ id: "q1", text: "检查电池数据" }]}
        queueLabel="待发送消息"
        steerLabel="插队"
        editLabel="编辑排队消息"
        removeLabel="移除排队消息"
        onQueueEdit={() => {}}
        onQueueSteer={() => {}}
        onQueueRemove={() => {}}
      />,
    );

    expect(screen.getByRole("list", { name: "待发送消息" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "编辑排队消息" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "插队" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "移除排队消息" })).toBeInTheDocument();

    rerender(<QueueHarness initialValue="" queued={[]} />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("disables the stop action while generating without onStop", () => {
    render(
      <PromptInput
        label="Message"
        value="Draft"
        onValueChange={() => {}}
        onSubmit={() => {}}
        state="generating"
      />,
    );

    expect(screen.getByRole("button", { name: "Stop generating" })).toBeDisabled();
  });

  it("renders a leading control before the textarea and keeps the keyboard order", () => {
    render(
      <PromptInput
        label="Message"
        value="Draft"
        onValueChange={() => {}}
        onSubmit={() => {}}
        leading={<button type="button">Composer options</button>}
      />,
    );

    const leading = screen.getByRole("button", { name: "Composer options" });
    const input = screen.getByRole("textbox", { name: "Message" });
    const send = screen.getByRole("button", { name: "Send" });
    expect(leading.parentElement).toHaveAttribute("data-part", "leading");
    expect(leading.parentElement?.parentElement).toHaveAttribute("data-part", "input-row");
    expect(leading.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(input.compareDocumentPosition(send) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("renders a toolbar in the footer before the primary action", () => {
    render(
      <PromptInput
        label="Message"
        value="Draft"
        onValueChange={() => {}}
        onSubmit={() => {}}
        toolbar={<button type="button">Attach files</button>}
      />,
    );

    const form = screen.getByRole("textbox", { name: "Message" }).closest("form");
    const toolbar = screen.getByRole("button", { name: "Attach files" });
    const send = screen.getByRole("button", { name: "Send" });
    expect(form).toContainElement(toolbar);
    expect(toolbar.compareDocumentPosition(send) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The flexible toolbar keeps a full 40px control width instead of collapsing to zero.
    expect(toolbar.parentElement).toHaveAttribute("data-part", "toolbar");
    expect(toolbar.parentElement).toHaveClass("min-w-10", "me-auto", "overflow-x-auto");
  });

  it("renders toolbarEnd between the flexible toolbar and the primary action", () => {
    render(
      <PromptInput
        label="Message"
        value="Draft"
        onValueChange={() => {}}
        onSubmit={() => {}}
        toolbar={<button type="button">Attach files</button>}
        toolbarEnd={<button type="button">Model</button>}
      />,
    );

    const attach = screen.getByRole("button", { name: "Attach files" });
    const model = screen.getByRole("button", { name: "Model" });
    const send = screen.getByRole("button", { name: "Send" });
    expect(attach.compareDocumentPosition(model) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(model.compareDocumentPosition(send) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("wires the keyboard hint and error through aria-describedby and role=alert", () => {
    const { rerender } = render(
      <PromptInput label="Message" value="Draft" onValueChange={() => {}} onSubmit={() => {}} />,
    );

    const input = screen.getByRole("textbox", { name: "Message" });
    const hintId = input.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(hintId)).toHaveTextContent(
      "Press Enter to send, Shift+Enter for a new line.",
    );
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    rerender(
      <PromptInput
        label="Message"
        value="Draft"
        onValueChange={() => {}}
        onSubmit={() => {}}
        keyboardHint="Press Enter to send."
        error="Could not send the message."
      />,
    );

    const alert = screen.getByRole("alert");
    const describedBy = (input.getAttribute("aria-describedby") ?? "").split(" ");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(describedBy).toHaveLength(2);
    expect(describedBy).toContain(alert.id);
    expect(document.getElementById(describedBy[0] ?? "")).toHaveTextContent("Press Enter to send.");
    expect(input.closest('[data-part="shell"]')).toHaveClass("border-error-base");
    expect(input.closest('[data-part="shell"]')).not.toContainElement(alert);

    rerender(
      <PromptInput
        label="Message"
        value="Draft"
        onValueChange={() => {}}
        onSubmit={() => {}}
        keyboardHint=""
      />,
    );
    expect(input.getAttribute("aria-describedby")).toBeNull();
  });

  it("natively disables the composer and marks the shell while disabled", () => {
    render(
      <PromptInput
        label="Message"
        value="Draft"
        onValueChange={() => {}}
        onSubmit={() => {}}
        disabled
      />,
    );

    const input = screen.getByRole("textbox", { name: "Message" });
    const shell = input.closest('[data-part="shell"]');
    expect(input).toBeDisabled();
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    expect(shell).toHaveAttribute("data-disabled", "true");
    expect(shell).toHaveClass("opacity-50");
  });

  it("restores focus to the textarea with preventScroll after a submit", async () => {
    const onSubmit = vi.fn();
    render(<ComposerHarness onSubmit={onSubmit} />);

    const input = screen.getByRole("textbox", { name: "Message" });
    const send = screen.getByRole("button", { name: "Send" });
    const focusSpy = vi.spyOn(input, "focus");

    send.focus();
    await userEvent.click(send);

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(input).toHaveFocus();
    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("uses field-sizing-content and falls back to scrollHeight on older browsers", () => {
    vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockReturnValue(140);
    vi.stubGlobal("CSS", { supports: () => true });

    const { rerender } = render(
      <PromptInput
        label="Message"
        value={"One\nTwo\nThree"}
        onValueChange={() => {}}
        onSubmit={() => {}}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Message" });
    expect(input.style.height).toBe("");

    vi.stubGlobal("CSS", { supports: () => false });
    rerender(
      <PromptInput
        label="Message"
        value={"One\nTwo\nThree\nFour"}
        onValueChange={() => {}}
        onSubmit={() => {}}
      />,
    );
    expect(input.style.height).toBe("140px");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <ComposerHarness
          toolbar={<button type="button">Attach files</button>}
          toolbarEnd={<button type="button">Model</button>}
        />
        <ComposerHarness error="Could not send the message." />
        <ComposerHarness state="generating" onStop={() => {}} />
        <QueueHarness
          queued={[
            {
              id: "q1",
              text: "Check the battery numbers",
              attachments: [{ id: "brief", label: "brief.pdf" }],
            },
          ]}
          onQueueAdd={() => {}}
          onQueueEdit={() => {}}
          onQueueSteer={() => {}}
          onQueueRemove={() => {}}
        />
        <ComposerHarness disabled />
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
