import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { StatusIndicator } from "./StatusIndicator";

describe("StatusIndicator", () => {
  it("renders every status variant with a required word", () => {
    const { rerender } = render(<StatusIndicator variant="dots" label="Thinking" />);
    expect(screen.getByRole("status")).toHaveTextContent("Thinking");

    rerender(<StatusIndicator variant="shimmer" label="Thinking" />);
    expect(screen.getByRole("status")).toHaveTextContent("Thinking");

    rerender(<StatusIndicator variant="ticker" label="Working 3s" state="working" />);
    expect(screen.getByRole("status")).toHaveTextContent("Working 3s");

    rerender(<StatusIndicator variant="ticker" label="Worked for 12s" state="done" />);
    expect(screen.getByRole("status")).toHaveTextContent("Worked for 12s");

    rerender(<StatusIndicator variant="phase" label="Reading 3 sources" />);
    expect(screen.getByRole("status")).toHaveTextContent("Reading 3 sources");
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <StatusIndicator variant="dots" label="Thinking" />
        <StatusIndicator variant="shimmer" label="Thinking" />
        <StatusIndicator variant="ticker" label="Working 3s" state="working" />
        <StatusIndicator variant="phase" label="Reading 3 sources" />
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
