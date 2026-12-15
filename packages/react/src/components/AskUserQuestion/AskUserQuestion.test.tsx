import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { AskUserQuestion, type AskUserQuestionItem } from "./AskUserQuestion";

afterEach(() => {
  vi.useRealTimers();
});

const MULTI_STEP: AskUserQuestionItem[] = [
  {
    id: "channel",
    header: "Channel",
    question: "Which channel should lead?",
    detail: "Pick the primary channel.",
    options: [
      {
        label: "Newsletter",
        description: "Warmest audience.",
        recommended: true,
      },
      { label: "YouTube", description: "Highest reach." },
    ],
    customPlaceholder: "Other channel…",
  },
  {
    id: "topics",
    header: "Topics",
    question: "Which topics should the drafts cover?",
    multiSelect: true,
    options: [{ label: "Battery" }, { label: "Charging" }, { label: "Repair" }],
    customPlaceholder: "Other topic…",
  },
  {
    id: "tone",
    header: "Tone",
    question: "What tone should the posts use?",
    options: [{ label: "Practical" }, { label: "Light" }],
  },
];

describe("AskUserQuestion", () => {
  it("renders a labelled form with native choices and linked descriptions", () => {
    const { container } = render(
      <AskUserQuestion label="Campaign questions" questions={MULTI_STEP} onSubmit={vi.fn()} />,
    );

    const form = screen.getByRole("form", { name: "Campaign questions" });
    expect(form).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Which channel should lead?" })).toBeInTheDocument();
    expect(screen.getByText("1 / 3")).toBeInTheDocument();

    const newsletter = screen.getByRole("radio", { name: /Newsletter Recommended/i });
    expect(newsletter).toHaveAttribute("type", "radio");
    expect(newsletter).toHaveAccessibleDescription("Warmest audience.");
    expect(screen.getByText("Recommended")).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.getByRole("textbox", { name: "Other answer" })).toBeInTheDocument();

    expect(container.querySelector("[data-ask-user-question]")).toHaveAttribute(
      "data-question-index",
      "0",
    );
  });

  it("advances a single-select question after a beat and moves focus to the next title", () => {
    vi.useFakeTimers();
    const onSubmit = vi.fn();
    render(
      <AskUserQuestion label="Campaign questions" questions={MULTI_STEP} onSubmit={onSubmit} />,
    );

    const newsletter = screen.getByRole("radio", { name: /Newsletter/ });
    fireEvent.click(newsletter);
    expect(newsletter).toBeChecked();
    expect(screen.getByRole("group", { name: "Which channel should lead?" })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(200);
    });

    const nextTitle = screen.getByText("Which topics should the drafts cover?");
    expect(nextTitle).toHaveFocus();
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: /Newsletter/ })).not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("does not auto-advance while arrow keys move through radio options", () => {
    vi.useFakeTimers();
    render(
      <AskUserQuestion label="Campaign questions" questions={MULTI_STEP} onSubmit={vi.fn()} />,
    );

    const newsletter = screen.getByRole("radio", { name: /Newsletter/ });
    newsletter.focus();
    fireEvent.keyDown(newsletter, { key: "ArrowDown" });
    const youTube = screen.getByRole("radio", { name: /YouTube/ });
    fireEvent.click(youTube);
    fireEvent.keyUp(youTube, { key: "ArrowDown" });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.getByRole("group", { name: "Which channel should lead?" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /YouTube/ })).toBeChecked();
  });

  it("collects skipped, multi-select, custom, and single answers into one batch", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(
      <AskUserQuestion label="Campaign questions" questions={MULTI_STEP} onSubmit={onSubmit} />,
    );

    await user.click(screen.getByRole("button", { name: "Skip" }));
    expect(screen.getByText("2 / 3")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "Battery" }));
    await user.click(screen.getByRole("checkbox", { name: "Repair" }));
    await user.type(screen.getByRole("textbox", { name: "Other answer" }), "  Safety  ");
    expect(screen.getByRole("checkbox", { name: "Battery" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Charging" })).not.toBeChecked();

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("3 / 3")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Practical" }));
    await user.click(screen.getByRole("button", { name: "Send answers" }));
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith([
      { id: "channel", selected: [], skipped: true },
      { id: "topics", selected: ["Battery", "Repair"], custom: "Safety" },
      { id: "tone", selected: ["Practical"] },
    ]);
  });

  it("keeps custom and option answers exclusive on single-select", async () => {
    const user = userEvent.setup();
    render(
      <AskUserQuestion label="Single question" questions={[MULTI_STEP[0]!]} onSubmit={vi.fn()} />,
    );

    const other = screen.getByRole("textbox", { name: "Other answer" });
    await user.click(screen.getByRole("radio", { name: /Newsletter/ }));
    expect(screen.getByRole("radio", { name: /Newsletter/ })).toBeChecked();

    await user.type(other, "Podcast");
    expect(screen.getByRole("radio", { name: /Newsletter/ })).not.toBeChecked();
    expect(other).toHaveValue("Podcast");

    await user.click(screen.getByRole("radio", { name: /YouTube/ }));
    expect(screen.getByRole("radio", { name: /YouTube/ })).toBeChecked();
    expect(other).toHaveValue("");
  });

  it("supports number shortcuts outside text fields and ignores them inside the custom input", () => {
    const { rerender } = render(
      <AskUserQuestion label="Shortcut form" questions={[MULTI_STEP[1]!]} onSubmit={vi.fn()} />,
    );
    const form = screen.getByRole("form", { name: "Shortcut form" });
    fireEvent.keyDown(form, { key: "2" });
    expect(screen.getByRole("checkbox", { name: "Charging" })).toBeChecked();

    rerender(
      <AskUserQuestion label="Shortcut form" questions={[MULTI_STEP[0]!]} onSubmit={vi.fn()} />,
    );
    const single = screen.getByRole("form", { name: "Shortcut form" });
    const other = screen.getByRole("textbox", { name: "Other answer" });
    other.focus();
    fireEvent.keyDown(other, { key: "1" });
    expect(screen.getByRole("radio", { name: /Newsletter/ })).not.toBeChecked();

    fireEvent.keyDown(single, { key: "1" });
    expect(screen.getByRole("radio", { name: /Newsletter/ })).toBeChecked();
  });

  it("skips questions without discarding earlier answers and submits skipped last questions", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(
      <AskUserQuestion label="Campaign questions" questions={MULTI_STEP} onSubmit={onSubmit} />,
    );

    await user.click(screen.getByRole("button", { name: "Skip" }));
    expect(screen.getByText("2 / 3")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "Battery" }));
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("3 / 3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Skip" }));
    expect(onSubmit).toHaveBeenCalledWith([
      { id: "channel", selected: [], skipped: true },
      { id: "topics", selected: ["Battery"] },
      { id: "tone", selected: [], skipped: true },
    ]);
  });

  it("supports Back and reports an incomplete answer on the primary action", async () => {
    const user = userEvent.setup();
    render(
      <AskUserQuestion
        label="Campaign questions"
        questions={MULTI_STEP}
        defaultQuestionIndex={1}
        onSubmit={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Choose an option or write an answer first.",
    );
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Battery" })).toHaveFocus();

    await user.click(screen.getByRole("checkbox", { name: "Battery" }));
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
    expect(screen.getByRole("status")).not.toHaveTextContent("Choose an option");

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Battery" })).toBeChecked();
  });

  it("collapses to the header summary without losing drafts", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <AskUserQuestion label="Topics question" questions={[MULTI_STEP[1]!]} onSubmit={vi.fn()} />,
    );

    await user.click(screen.getByRole("checkbox", { name: "Battery" }));
    const toggle = screen.getByRole("button", { name: "Collapse question" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    await user.click(toggle);
    const expand = screen.getByRole("button", { name: "Expand question" });
    expect(expand).toHaveAttribute("aria-expanded", "false");
    const bodyId = toggle.getAttribute("aria-controls");
    const body = container.querySelector<HTMLElement>(`[id="${bodyId}"]`);
    expect(body).toHaveAttribute("hidden");
    expect(screen.queryByRole("checkbox", { name: "Battery" })).not.toBeInTheDocument();
    expect(
      screen.getByText("Which topics should the drafts cover?", { selector: "span" }),
    ).toBeInTheDocument();

    await user.click(expand);
    expect(screen.getByRole("checkbox", { name: "Battery" })).toBeChecked();
  });

  it("calls onDismiss and disables every control while submitting", async () => {
    const onDismiss = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <AskUserQuestion
        label="Campaign questions"
        questions={MULTI_STEP}
        onDismiss={onDismiss}
        onSubmit={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Dismiss question" }));
    expect(onDismiss).toHaveBeenCalledOnce();

    rerender(
      <AskUserQuestion
        label="Campaign questions"
        questions={MULTI_STEP}
        onDismiss={onDismiss}
        submitting
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getByRole("form", { name: "Campaign questions" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByRole("radio", { name: /Newsletter/ })).toBeDisabled();
    expect(screen.getByRole("textbox", { name: "Other answer" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Skip" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Collapse question" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Dismiss question" })).toBeDisabled();
  });

  it("supports a free-text-only question with Enter to continue and Shift+Enter for a newline", () => {
    const onSubmit = vi.fn();
    const questions: AskUserQuestionItem[] = [
      {
        id: "brief",
        question: "What should I prioritize next?",
        detail: "Keep it short.",
        customPlaceholder: "Focus on European commuters",
      },
    ];
    render(
      <AskUserQuestion label="Follow-up question" questions={questions} onSubmit={onSubmit} />,
    );

    const textarea = screen.getByRole("textbox", { name: "Your answer" });
    fireEvent.change(textarea, { target: { value: "Focus on European commuters" } });
    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: true });
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.keyDown(textarea, { key: "Enter", isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.keyDown(textarea, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith([
      { id: "brief", selected: [], custom: "Focus on European commuters" },
    ]);
  });

  it("supports controlled navigation and collapse", async () => {
    const onQuestionIndexChange = vi.fn();
    const onCollapsedChange = vi.fn();
    const user = userEvent.setup();

    function Controlled() {
      const [index, setIndex] = useState(0);
      const [collapsed, setCollapsed] = useState(false);
      return (
        <AskUserQuestion
          label="Controlled questions"
          questions={MULTI_STEP}
          questionIndex={index}
          onQuestionIndexChange={(next) => {
            onQuestionIndexChange(next);
            setIndex(next);
          }}
          collapsed={collapsed}
          onCollapsedChange={(next) => {
            onCollapsedChange(next);
            setCollapsed(next);
          }}
          onSubmit={vi.fn()}
        />
      );
    }

    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: "Skip" }));
    expect(onQuestionIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("2 / 3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Collapse question" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Expand question" })).toBeInTheDocument();
  });

  it("renders nothing when there are no questions", () => {
    const { container } = render(
      <AskUserQuestion label="Empty" questions={[]} onSubmit={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("has no serious accessibility violations", async () => {
    const { container } = render(
      <AskUserQuestion
        label="Campaign questions"
        questions={MULTI_STEP}
        defaultQuestionIndex={1}
        onDismiss={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    await expectNoA11yViolations(container);
  });
});
