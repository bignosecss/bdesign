import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { PermissionMode, type PermissionModeId, type PermissionModeOption } from "./PermissionMode";

const MODES: PermissionModeOption[] = [
  {
    id: "approval-required",
    label: "Supervised",
    description: "Ask before commands and file changes.",
  },
  {
    id: "auto-accept-edits",
    label: "Auto-accept edits",
    description: "Auto-approve edits, ask before other actions.",
  },
  {
    id: "auto",
    label: "Auto",
    description: "Supported providers approve routine actions; others still ask.",
    disabledReason: "Only supported by the hosted provider.",
  },
  {
    id: "full-access",
    label: "Full access",
    description: "Allow commands and edits without prompts.",
  },
];

function ModeHarness({ onMode }: { onMode?: (mode: PermissionModeId) => void }) {
  const [mode, setMode] = useState<PermissionModeId>("approval-required");
  return (
    <PermissionMode
      label="Permission mode"
      modes={MODES}
      mode={mode}
      onModeChange={(next) => {
        setMode(next);
        onMode?.(next);
      }}
    />
  );
}

describe("PermissionMode", () => {
  it("shows the current mode, previews options and reports the pick", async () => {
    const onMode = vi.fn();
    render(<ModeHarness onMode={onMode} />);

    const trigger = screen.getByRole("button", { name: "Permission mode: Supervised" });
    expect(trigger).toHaveTextContent("Supervised");
    await userEvent.click(trigger);

    const menu = await screen.findByRole("menu", { name: "Permission mode" });
    expect(menu).toHaveTextContent("Permissions");
    const supervised = screen.getByRole("menuitemradio", { name: "Supervised" });
    expect(supervised).toHaveAttribute("aria-checked", "true");
    expect(supervised).toHaveAccessibleDescription("Ask before commands and file changes.");

    const full = screen.getByRole("menuitemradio", { name: "Full access" });
    await userEvent.hover(full);
    expect(menu).toHaveTextContent("Allow commands and edits without prompts.");

    await userEvent.click(full);
    expect(onMode).toHaveBeenCalledWith("full-access");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Permission mode: Full access" })).toHaveTextContent(
      "Full access",
    );
  });

  it("previews via focus, skips disabled modes with arrows and picks with Enter", async () => {
    const onMode = vi.fn();
    render(<ModeHarness onMode={onMode} />);

    const trigger = screen.getByRole("button", { name: "Permission mode: Supervised" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const menu = await screen.findByRole("menu", { name: "Permission mode" });
    const supervised = screen.getByRole("menuitemradio", { name: "Supervised" });
    await waitFor(() => expect(supervised).toHaveFocus());

    const disabled = screen.getByRole("menuitemradio", { name: "Auto" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");
    expect(disabled).toHaveAttribute("data-disabled", "");
    expect(menu).toHaveTextContent("Ask before commands and file changes.");

    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(screen.getByRole("menuitemradio", { name: "Auto-accept edits" })).toHaveFocus(),
    );
    expect(menu).toHaveTextContent("Auto-approve edits, ask before other actions.");

    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(screen.getByRole("menuitemradio", { name: "Full access" })).toHaveFocus(),
    );
    expect(menu).toHaveTextContent("Allow commands and edits without prompts.");

    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() =>
      expect(screen.getByRole("menuitemradio", { name: "Auto-accept edits" })).toHaveFocus(),
    );
    await userEvent.keyboard("{Enter}");
    expect(onMode).toHaveBeenCalledWith("auto-accept-edits");
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("closes with Escape, restores focus and disables empty or disabled modes", async () => {
    const { rerender } = render(<ModeHarness />);
    const trigger = screen.getByRole("button", { name: "Permission mode: Supervised" });
    await userEvent.click(trigger);
    expect(await screen.findByRole("menu")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();

    rerender(
      <PermissionMode
        label="Permission mode"
        modes={MODES}
        mode="auto"
        onModeChange={vi.fn()}
        disabled
      />,
    );
    const disabledTrigger = screen.getByRole("button", { name: "Permission mode: Auto" });
    expect(disabledTrigger).toBeDisabled();
    await userEvent.click(disabledTrigger);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    rerender(
      <PermissionMode label="Permission mode" modes={[]} mode="auto" onModeChange={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: "Permission mode: auto" })).toBeDisabled();
  });

  it("has no serious accessibility violations when open", async () => {
    render(<ModeHarness />);
    await userEvent.click(screen.getByRole("button", { name: /Permission mode:/ }));
    const menu = await screen.findByRole("menu");
    await expectNoA11yViolations(menu);
  });
});
