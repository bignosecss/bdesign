import { describe, expect, it } from "vitest";
import { buildReply, createReply, replyToMeta, topicForPrompt } from "./mock-replies";
import { createSeedConversations } from "./seed";

describe("scripted replies", () => {
  it("routes prompts by topic in English and Chinese", () => {
    expect(topicForPrompt("Hello there")).toBe("greeting");
    expect(topicForPrompt("你好")).toBe("greeting");
    expect(topicForPrompt("Explain the Gaussian integral")).toBe("math");
    expect(topicForPrompt("用公式解释高斯积分")).toBe("math");
    expect(topicForPrompt("Draw a flowchart")).toBe("diagram");
    expect(topicForPrompt("画出回答生成流程")).toBe("diagram");
    expect(topicForPrompt("Show React code")).toBe("code");
    expect(topicForPrompt("写一个 React 组件")).toBe("code");
    expect(topicForPrompt("Summarise this week")).toBe("research");
  });

  it("builds citations that match every cited source", () => {
    const reply = createReply("Summarise the weekly research", "en");
    const meta = replyToMeta(reply, "en");
    expect(meta.sources?.length).toBeGreaterThan(0);
    for (const source of meta.sources ?? []) {
      const citation = meta.citations?.[source.id];
      expect(citation?.title).toBe(source.title);
      expect(citation?.domain).toBe(source.domain);
    }
    expect(reply.text).toContain("citation:digest");
  });

  it("renders math and diagram examples with their fenced syntax", () => {
    expect(buildReply("math", "zh-CN").text).toContain("$$");
    expect(buildReply("diagram", "en").text).toContain("```mermaid");
  });

  it("seeds two complete localized conversations with a multi-turn research thread", () => {
    const conversations = createSeedConversations("en");
    expect(conversations).toHaveLength(2);
    expect(conversations[0]?.messages.map((message) => message.role)).toEqual([
      "user",
      "assistant",
      "user",
      "assistant",
    ]);
    expect(conversations[1]?.messages.map((message) => message.role)).toEqual([
      "user",
      "assistant",
    ]);
    expect(conversations.every((item) => item.messages.every((m) => m.status === "complete"))).toBe(
      true,
    );
    const zh = createSeedConversations("zh-CN");
    expect(zh[0]?.messages[2]?.text).toBe("应该先跟进哪个信号？");
    expect(conversations[0]?.messages[2]?.text).toBe("Which signal should we act on first?");
  });
});
