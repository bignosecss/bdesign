import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarList,
  SidebarPanel,
  SidebarRail,
} from "./Sidebar";

function LayoutHarness({ onWidth }: { onWidth?: (width: number) => void }) {
  const [open, setOpen] = useState(true);
  const [width, setWidth] = useState(240);
  return (
    <Sidebar
      open={open}
      width={width}
      onWidthChange={(next) => {
        setWidth(next);
        onWidth?.(next);
      }}
      resizeLabel="Resize sidebar"
      panel={
        <SidebarPanel>
          <SidebarHeader>
            <span>Workspace</span>
            <button type="button" onClick={() => setOpen(false)}>
              Hide
            </button>
          </SidebarHeader>
          <SidebarList label="Conversations">List</SidebarList>
          <SidebarFooter>Footer</SidebarFooter>
        </SidebarPanel>
      }
      rail={
        <SidebarRail data-testid="rail-content">
          <span>Rail</span>
        </SidebarRail>
      }
    >
      <p>Main content</p>
    </Sidebar>
  );
}

describe("Sidebar", () => {
  it("renders the layout, panel slots and collapsed rail", () => {
    render(<LayoutHarness />);

    const root = document.querySelector('[data-part="sidebar"]') as HTMLElement;
    expect(root).toHaveAttribute("data-sidebar-open", "true");
    expect(root.style.getPropertyValue("--bd-sidebar-edge")).toBe("240px");
    expect(root.style.getPropertyValue("--bd-sidebar-offset")).toBe("240px");
    expect(screen.getByRole("complementary", { hidden: true })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Conversations" })).toBeInTheDocument();
    expect(screen.getByText("Main content")).toBeInTheDocument();
    expect(screen.getByText("Rail")).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Resize sidebar" })).toHaveAttribute(
      "aria-valuenow",
      "240",
    );
  });

  it("resizes from the keyboard and collapses to the rail", async () => {
    const onWidth = vi.fn();
    render(<LayoutHarness onWidth={onWidth} />);
    const handle = screen.getByRole("separator", { name: "Resize sidebar" });
    handle.focus();
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(onWidth).toHaveBeenCalledWith(256);
    expect(handle).toHaveAttribute("aria-valuenow", "256");
    fireEvent.keyDown(handle, { key: "ArrowRight", shiftKey: true });
    expect(onWidth).toHaveBeenLastCalledWith(288);
    fireEvent.keyDown(handle, { key: "Home" });
    expect(onWidth).toHaveBeenLastCalledWith(176);
    fireEvent.keyDown(handle, { key: "End" });
    expect(onWidth).toHaveBeenLastCalledWith(360);

    await userEvent.click(screen.getByRole("button", { name: "Hide" }));
    const root = document.querySelector('[data-part="sidebar"]') as HTMLElement;
    expect(root).toHaveAttribute("data-sidebar-open", "false");
    expect(root.style.getPropertyValue("--bd-sidebar-edge")).toBe("56px");
    expect(document.querySelector("[data-sidebar-panel]")).toHaveAttribute("data-open", "false");
    expect(document.querySelector("[data-sidebar-panel]")).toHaveAttribute("aria-hidden", "true");
    expect(document.querySelector("[data-sidebar-panel]")).toHaveAttribute("inert");
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<LayoutHarness />);
    await expectNoA11yViolations(container);
  });
});

function ItemHarness({
  onRename,
  onCancel,
  onSelect,
  actions,
}: {
  onRename?: (title: string) => void;
  onCancel?: () => void;
  onSelect?: () => void;
  actions?: ReactNode;
}) {
  const [title, setTitle] = useState("Weekly digest");
  const [editing, setEditing] = useState(false);
  return (
    <ul>
      <SidebarItem
        itemId="digest"
        title={title}
        active
        actions={actions}
        onSelect={onSelect}
        onStartRename={() => setEditing(true)}
        editing={editing}
        onRename={(next) => {
          onRename?.(next);
          setTitle(next);
          setEditing(false);
        }}
        onCancelRename={() => {
          onCancel?.();
          setEditing(false);
        }}
        renameLabel="Conversation name"
        renamePlaceholder="e.g. Weekly research"
      />
    </ul>
  );
}

describe("SidebarItem", () => {
  it("renders an active row and selects on click", async () => {
    const onSelect = vi.fn();
    render(<ItemHarness onSelect={onSelect} actions={<span data-testid="actions">…</span>} />);
    const button = screen.getByRole("button", { name: "Weekly digest" });
    expect(button).toHaveAttribute("data-sidebar-item-id", "digest");
    expect(button).toHaveAttribute("aria-current", "page");
    expect(button).toHaveAttribute("aria-keyshortcuts", "F2");
    expect(screen.getByTestId("actions")).toBeInTheDocument();
    await userEvent.click(button);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("starts inline rename from F2, selects the text, commits on Enter and restores focus", async () => {
    const onRename = vi.fn();
    render(<ItemHarness onRename={onRename} />);
    const button = screen.getByRole("button", { name: "Weekly digest" });
    button.focus();
    fireEvent.keyDown(button, { key: "F2" });
    const input = (await screen.findByRole("textbox", {
      name: "Conversation name",
    })) as HTMLInputElement;
    await waitFor(() => expect(input).toHaveFocus());
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe("Weekly digest".length);
    await userEvent.clear(input);
    await userEvent.type(input, "Quarterly notes{Enter}");
    expect(onRename).toHaveBeenCalledWith("Quarterly notes");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Quarterly notes" })).toHaveFocus(),
    );
  });

  it("cancels inline rename on Escape and restores focus", async () => {
    const onRename = vi.fn();
    const onCancel = vi.fn();
    render(<ItemHarness onRename={onRename} onCancel={onCancel} />);
    const button = screen.getByRole("button", { name: "Weekly digest" });
    await userEvent.dblClick(button);
    const input = await screen.findByRole("textbox", { name: "Conversation name" });
    await userEvent.type(input, "Discard");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onRename).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Weekly digest" })).toHaveFocus(),
    );
  });

  it("cancels when the trimmed draft is empty", async () => {
    const onCancel = vi.fn();
    render(<ItemHarness onCancel={onCancel} />);
    await userEvent.dblClick(screen.getByRole("button", { name: "Weekly digest" }));
    const input = await screen.findByRole("textbox", { name: "Conversation name" });
    await userEvent.clear(input);
    fireEvent.blur(input);
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(<ItemHarness />);
    await expectNoA11yViolations(container);
  });
});
