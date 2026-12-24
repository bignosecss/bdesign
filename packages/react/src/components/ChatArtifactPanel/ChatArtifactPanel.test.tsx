import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "../Button/Button";
import { ChatArtifactPanel, type ChatArtifactPanelHandle } from "./ChatArtifactPanel";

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

describe("ChatArtifactPanel", () => {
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
    const { container } = render(<ArtifactHarness />);

    await expectNoA11yViolations(container);
  });
});
