import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ChatStatus } from "./ChatStatus";

describe("ChatStatus", () => {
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

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <div>
        <ChatStatus variant="dots" label="Thinking" />
        <ChatStatus variant="shimmer" label="Thinking" />
        <ChatStatus variant="ticker" label="Working 3s" state="working" />
        <ChatStatus variant="phase" label="Reading 3 sources" />
      </div>,
    );

    await expectNoA11yViolations(container);
  });
});
