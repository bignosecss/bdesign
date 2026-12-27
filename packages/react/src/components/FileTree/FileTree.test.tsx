import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { FileTree, type FileTreeItem } from "./FileTree";

const FILES: FileTreeItem[] = [
  { id: "app", path: "src/app.tsx", status: "modified", meta: "+12 −4" },
  { id: "diff", path: "src/components/diff.tsx", status: "added", meta: "+46" },
  { id: "readme", path: "README.md" },
];

describe("FileTree", () => {
  it("groups files into folders, toggles folders and selects a file", async () => {
    const onSelect = vi.fn();
    render(<FileTree label="Changed files" items={FILES} selectedId="diff" onSelect={onSelect} />);

    expect(screen.getByRole("list", { name: "Changed files" })).toBeInTheDocument();
    const src = screen.getByRole("button", { name: "src" });
    expect(src).toHaveAttribute("aria-expanded", "true");
    const diff = screen.getByRole("button", { name: /diff\.tsx/ });
    expect(diff).toHaveAttribute("aria-current", "true");
    expect(diff).toHaveTextContent("Added");
    expect(screen.getByRole("button", { name: /readme\.md/i })).toHaveTextContent("README.md");

    await userEvent.click(src);
    expect(src).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: /diff\.tsx/ })).not.toBeInTheDocument();

    await userEvent.click(src);
    await userEvent.click(screen.getByRole("button", { name: /app\.tsx/ }));
    expect(onSelect).toHaveBeenCalledWith("app");
  });

  it("keeps files static without onSelect and renders nothing when empty", () => {
    const { container, rerender } = render(
      <div>
        <FileTree label="Changed files" items={FILES} selectedId="app" />
      </div>,
    );
    expect(screen.queryByRole("button", { name: /app\.tsx/ })).not.toBeInTheDocument();
    expect(container.querySelector('[data-file-change="app"]')).toHaveAttribute(
      "aria-current",
      "true",
    );

    rerender(<FileTree label="Changed files" items={[]} />);
    expect(container.querySelector("[data-file-tree]")).not.toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <FileTree label="Changed files" items={FILES} selectedId="app" onSelect={vi.fn()} />,
    );
    await expectNoA11yViolations(container);
    await waitFor(() => expect(container.querySelector("[data-file-tree]")).toBeInTheDocument());
  });
});
