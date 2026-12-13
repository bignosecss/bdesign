import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Progress } from "./Progress";

describe("Progress", () => {
  it("exposes a labelled determinate progressbar", () => {
    render(<Progress value={64} label="Indexing 25 sources" />);

    const bar = screen.getByRole("progressbar", { name: "Indexing 25 sources" });
    expect(bar).toHaveAttribute("aria-valuenow", "64");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("64%")).toBeInTheDocument();
  });

  it("clamps values to the declared range", () => {
    const { rerender } = render(<Progress value={140} max={100} label="Uploading" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");

    rerender(<Progress value={-20} max={100} label="Uploading" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });

  it("renders a ring variant with the same semantics", () => {
    const { container } = render(
      <Progress value={24} label="Indexing 25 sources" variant="ring" />,
    );

    const bar = screen.getByRole("progressbar", { name: "Indexing 25 sources" });
    expect(bar).toHaveAttribute("aria-valuenow", "24");
    expect(container.querySelector("svg")).not.toBeNull();
    expect(screen.getByText("24%")).toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <Progress value={64} label="Indexing" />
        <Progress value={24} label="Uploading" variant="ring" />
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
