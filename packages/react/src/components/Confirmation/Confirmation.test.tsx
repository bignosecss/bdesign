import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Confirmation } from "./Confirmation";

describe("Confirmation", () => {
  it("resolves an approval into a status message", async () => {
    const onAllow = vi.fn();
    const onDeny = vi.fn();
    const { rerender } = render(
      <Confirmation title="Publish 3 drafts?" onAllow={onAllow} onDeny={onDeny} />,
    );

    expect(screen.getByRole("group", { name: "Publish 3 drafts?" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Publish 3 drafts?" }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Allow" }));
    expect(onAllow).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Deny" }));
    expect(onDeny).toHaveBeenCalledOnce();

    rerender(
      <Confirmation
        title="Publish 3 drafts?"
        result="approved"
        onAllow={onAllow}
        onDeny={onDeny}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Approved");
    expect(screen.queryByRole("button", { name: "Allow" })).not.toBeInTheDocument();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <Confirmation title="Publish drafts?" onAllow={() => {}} onDeny={() => {}} />,
    );

    await expectNoA11yViolations(container);
  });
});
