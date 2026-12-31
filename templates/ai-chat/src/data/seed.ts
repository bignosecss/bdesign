import { getCopy, type Locale } from "../i18n/messages";
import type { Conversation } from "../model/types";
import { buildReply, replyToMeta, type MockReply } from "./mock-replies";

/** Two ready-made conversations so the first screen shows rich content, multiple turns and switching. */
export function createSeedConversations(locale: Locale): Conversation[] {
  const copy = getCopy(locale);
  const now = Date.now();

  const researchCreatedAt = now - 30_000;
  const researchReply = buildReply("research", locale);
  const followUpReply: MockReply = { text: copy.seededReplies.researchFollowUp };
  const research: Conversation = {
    id: "seed-research",
    title: copy.seededTitles.research,
    createdAt: researchCreatedAt,
    updatedAt: researchCreatedAt + 3000,
    messages: [
      {
        id: "seed-research-user",
        role: "user",
        text: copy.seededPrompts.research,
        status: "complete",
        createdAt: researchCreatedAt,
      },
      {
        id: "seed-research-assistant",
        role: "assistant",
        text: researchReply.text,
        status: "complete",
        createdAt: researchCreatedAt + 1000,
        meta: replyToMeta(researchReply, locale),
      },
      {
        id: "seed-research-follow-up-user",
        role: "user",
        text: copy.seededPrompts.researchFollowUp,
        status: "complete",
        createdAt: researchCreatedAt + 2000,
      },
      {
        id: "seed-research-follow-up-assistant",
        role: "assistant",
        text: followUpReply.text,
        status: "complete",
        createdAt: researchCreatedAt + 3000,
        meta: replyToMeta(followUpReply, locale),
      },
    ],
  };

  const mathCreatedAt = now - 120_000;
  const mathReply = buildReply("math", locale);
  const math: Conversation = {
    id: "seed-math",
    title: copy.seededTitles.math,
    createdAt: mathCreatedAt,
    updatedAt: mathCreatedAt + 1000,
    messages: [
      {
        id: "seed-math-user",
        role: "user",
        text: copy.seededPrompts.math,
        status: "complete",
        createdAt: mathCreatedAt,
      },
      {
        id: "seed-math-assistant",
        role: "assistant",
        text: mathReply.text,
        status: "complete",
        createdAt: mathCreatedAt + 1000,
        meta: replyToMeta(mathReply, locale),
      },
    ],
  };

  return [research, math];
}
