import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { PromptInput, type PromptInputAttachment } from "./PromptInput";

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
  error,
  disabled,
  keyboardHint,
}: {
  onSubmit?: () => void;
  onStop?: () => void;
  initialAttachments?: PromptInputAttachment[];
  state?: "idle" | "generating";
  toolbar?: ReactNode;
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

  it("renders a rounded shell around an auto-growing borderless textarea and removes attachments", async () => {
    render(<ComposerHarness />);

    const form = screen.getByRole("textbox", { name: "Message" }).closest("form");
    const shell = form?.querySelector('[data-part="shell"]');
    const input = screen.getByRole("textbox", { name: "Message" });

    expect(shell).toHaveClass("rounded-2xl", "border-border-control", "bg-surface-default", "p-2");
    expect(shell?.className).toContain("has-[textarea:focus-visible]:outline-2");
    expect(input.tagName).toBe("TEXTAREA");
    expect(input).toHaveClass(
      "field-sizing-content",
      "text-body-lg",
      "pointer-fine:text-body-md",
      "min-h-14",
      "sm:min-h-12",
      "max-h-52",
      "w-full",
      "resize-none",
      "overflow-y-auto",
    );
    expect(input.className).not.toContain("sm:text-body-md");
    expect(input.className).not.toMatch(/(?:^|\s)sm:text-/);
    expect(input.className).not.toContain("border");

    const remove = screen.getByRole("button", { name: "Remove brief.pdf" });
    expect(remove).toHaveClass("pointer-coarse:size-6");
    await userEvent.click(remove);
    expect(screen.queryByRole("button", { name: "Remove brief.pdf" })).not.toBeInTheDocument();
  });

  it("disables Send when there is no text and no attachment", async () => {
    const onSubmit = vi.fn();
    render(<PromptInput label="Message" value="" onValueChange={() => {}} onSubmit={onSubmit} />);

    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toBeDisabled();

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
        <ComposerHarness toolbar={<button type="button">Attach files</button>} />
        <ComposerHarness error="Could not send the message." />
        <ComposerHarness state="generating" onStop={() => {}} />
        <ComposerHarness disabled />
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
