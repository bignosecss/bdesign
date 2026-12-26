import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { InlineCitation } from "./InlineCitation";

describe("InlineCitation", () => {
  it("renders a quiet inline text trigger with a source card", async () => {
    render(
      <InlineCitation
        label="Source 1: wrenfield.com"
        domain="wrenfield.com"
        title="E-bike battery life and health"
        open
        onOpenChange={() => {}}
      >
        1
      </InlineCitation>,
    );

    const trigger = screen.getByRole("button", { name: "Source 1: wrenfield.com" });
    expect(trigger.className).toContain("rounded-sm");
    expect(trigger.className).toContain("text-accent-text");
    expect(trigger.className).not.toContain("rounded-full");
    expect(trigger.className).not.toContain("border-border-strong");
    expect(trigger).toHaveTextContent("1");

    const card = await screen.findByRole("tooltip");
    expect(card).toHaveTextContent("wrenfield.com");
    expect(card).toHaveTextContent("E-bike battery life and health");
    expect(card.className).toContain("shadow-overlay");
  });

  it("has no serious accessibility violations with the citation card open", async () => {
    render(
      <InlineCitation
        label="Source 1: wrenfield.com"
        domain="wrenfield.com"
        title="E-bike battery life and health"
        open
        onOpenChange={() => {}}
      >
        1
      </InlineCitation>,
    );

    await screen.findByRole("tooltip");
    await expectNoA11yViolations(document.body);
  });
});
