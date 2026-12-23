import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ChatComposer } from "./ChatComposer";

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

describe("ChatComposer", () => {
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

  it("disables the stop action while generating without onStop", () => {
    render(
      <ChatComposer
        label="Message"
        value="Draft"
        onValueChange={() => {}}
        onSubmit={() => {}}
        state="generating"
      />,
    );

    expect(screen.getByRole("button", { name: "Stop generating" })).toBeDisabled();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<ComposerHarness />);
    await expectNoA11yViolations(container);
  });
});
