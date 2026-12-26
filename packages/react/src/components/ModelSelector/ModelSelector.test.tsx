import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ModelSelector, type EffortOption, type ModelOption } from "./ModelSelector";

const MODELS: ModelOption[] = [
  { id: "wrenfield-2", label: "Wrenfield 2" },
  { id: "wrenfield-1", label: "Wrenfield 1" },
];

const EFFORTS: EffortOption[] = [
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
];

function SelectorHarness({ onModel, onEffort }: { onModel?: () => void; onEffort?: () => void }) {
  const [model, setModel] = useState("wrenfield-2");
  const [effort, setEffort] = useState("medium");
  return (
    <ModelSelector
      label="Model and effort"
      models={MODELS}
      model={model}
      onModelChange={(next) => {
        setModel(next);
        onModel?.();
      }}
      efforts={EFFORTS}
      effort={effort}
      onEffortChange={(next) => {
        setEffort(next);
        onEffort?.();
      }}
    />
  );
}

describe("ModelSelector", () => {
  it("combines model and effort in one labelled trigger and keeps the menu open while choosing", async () => {
    const onModel = vi.fn();
    const onEffort = vi.fn();
    render(<SelectorHarness onModel={onModel} onEffort={onEffort} />);

    const trigger = screen.getByRole("button", {
      name: "Model and effort: Wrenfield 2 · Medium",
    });
    await userEvent.click(trigger);

    const menu = await screen.findByRole("menu", { name: "Model and effort" });
    expect(menu).toHaveTextContent("Model");
    expect(menu).toHaveTextContent("Effort");
    const selectedModel = await screen.findByRole("menuitemradio", { name: "Wrenfield 2" });
    expect(selectedModel).toHaveAttribute("aria-checked", "true");
    const otherModel = screen.getByRole("menuitemradio", { name: "Wrenfield 1" });
    expect(otherModel).toHaveAttribute("aria-checked", "false");

    await userEvent.click(otherModel);
    expect(onModel).toHaveBeenCalledOnce();
    expect(await screen.findByRole("menuitemradio", { name: "Wrenfield 1" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("menu")).toBeVisible();

    await userEvent.click(screen.getByRole("menuitemradio", { name: "High" }));
    expect(onEffort).toHaveBeenCalledOnce();
    expect(screen.getByRole("menu")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Model and effort: Wrenfield 1 · High" }),
    ).toBeVisible();
  });

  it("closes with Escape and restores focus to the trigger, and does not open while disabled", async () => {
    const { rerender } = render(<SelectorHarness />);
    const trigger = screen.getByRole("button", { name: /Model and effort:/ });
    await userEvent.click(trigger);
    expect(await screen.findByRole("menu")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();

    rerender(
      <ModelSelector
        label="Model and effort"
        models={MODELS}
        model="wrenfield-2"
        efforts={EFFORTS}
        effort="medium"
        disabled
      />,
    );
    const disabledTrigger = screen.getByRole("button", { name: /Model and effort:/ });
    expect(disabledTrigger).toBeDisabled();
    await userEvent.click(disabledTrigger);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens from the keyboard and moves between radio items with arrow keys", async () => {
    const onModel = vi.fn();
    render(
      <ModelSelector
        label="Model and effort"
        models={MODELS}
        model="wrenfield-2"
        onModelChange={onModel}
        efforts={EFFORTS}
        effort="medium"
      />,
    );

    const trigger = screen.getByRole("button", { name: /Model and effort:/ });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(menu).toBeVisible();
    const first = screen.getByRole("menuitemradio", { name: "Wrenfield 2" });
    await waitFor(() => expect(first).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(screen.getByRole("menuitemradio", { name: "Wrenfield 1" })).toHaveFocus(),
    );
    await userEvent.keyboard("{Enter}");
    expect(onModel).toHaveBeenCalledWith("wrenfield-1");
  });

  it("shows only the effort label when models are omitted and supports a model-only picker", () => {
    const { rerender } = render(
      <ModelSelector label="Effort" efforts={EFFORTS} effort="low" modelLabel="Model" />,
    );
    expect(screen.getByRole("button", { name: "Effort: Low" })).toBeVisible();
    rerender(<ModelSelector label="Model" models={MODELS} model="wrenfield-1" />);
    expect(screen.getByRole("button", { name: "Model: Wrenfield 1" })).toBeVisible();
  });

  it("has no serious accessibility violations when open", async () => {
    render(
      <ModelSelector
        label="Model and effort"
        models={MODELS}
        model="wrenfield-2"
        efforts={EFFORTS}
        effort="medium"
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Model and effort:/ }));
    const menu = await screen.findByRole("menu");
    await expectNoA11yViolations(menu);
  });
});
