import type { AppState, Conversation, MessageStatus } from "./types";

export type AppAction =
  | { type: "state/replace"; state: AppState }
  | { type: "conversation/create"; conversation: Conversation }
  | { type: "conversation/select"; id: string | null }
  | { type: "conversation/rename"; id: string; title: string }
  | { type: "conversation/delete"; id: string }
  | { type: "conversation/touch"; id: string }
  | { type: "message/add"; conversationId: string; message: Conversation["messages"][number] }
  | { type: "message/remove"; conversationId: string; messageId: string }
  | { type: "message/append"; conversationId: string; messageId: string; chunk: string }
  | {
      type: "message/finish";
      conversationId: string;
      messageId: string;
      status: MessageStatus;
      durationMs?: number;
    }
  | { type: "model/set"; model: string }
  | { type: "effort/set"; effort: string };

export function createInitialState(
  conversations: Conversation[],
  preferences: { model: string; effort: string },
): AppState {
  const sorted = sortConversations(conversations);
  return {
    conversations: sorted,
    activeId: sorted[0]?.id ?? null,
    model: preferences.model,
    effort: preferences.effort,
  };
}

export function sortConversations(conversations: Conversation[]): Conversation[] {
  return [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
}

function mapConversation(
  state: AppState,
  id: string,
  update: (conversation: Conversation) => Conversation,
): AppState {
  return {
    ...state,
    conversations: state.conversations.map((conversation) =>
      conversation.id === id ? update(conversation) : conversation,
    ),
  };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "state/replace":
      return action.state;
    case "conversation/create":
      return {
        ...state,
        conversations: sortConversations([action.conversation, ...state.conversations]),
        activeId: action.conversation.id,
      };
    case "conversation/select":
      return { ...state, activeId: action.id };
    case "conversation/rename":
      return mapConversation(state, action.id, (conversation) => ({
        ...conversation,
        title: action.title,
      }));
    case "conversation/touch":
      return {
        ...state,
        conversations: sortConversations(
          state.conversations.map((conversation) =>
            conversation.id === action.id
              ? { ...conversation, updatedAt: Date.now() }
              : conversation,
          ),
        ),
      };
    case "conversation/delete": {
      const conversations = state.conversations.filter(
        (conversation) => conversation.id !== action.id,
      );
      const activeId =
        state.activeId === action.id ? (conversations[0]?.id ?? null) : state.activeId;
      return { ...state, conversations, activeId };
    }
    case "message/add":
      return {
        ...state,
        conversations: sortConversations(
          state.conversations.map((conversation) =>
            conversation.id === action.conversationId
              ? {
                  ...conversation,
                  updatedAt: action.message.createdAt,
                  messages: [...conversation.messages, action.message],
                }
              : conversation,
          ),
        ),
      };
    case "message/remove":
      return mapConversation(state, action.conversationId, (conversation) => ({
        ...conversation,
        messages: conversation.messages.filter((message) => message.id !== action.messageId),
      }));
    case "message/append":
      return mapConversation(state, action.conversationId, (conversation) => ({
        ...conversation,
        messages: conversation.messages.map((message) =>
          message.id === action.messageId
            ? { ...message, text: message.text + action.chunk }
            : message,
        ),
      }));
    case "message/finish":
      return mapConversation(state, action.conversationId, (conversation) => ({
        ...conversation,
        messages: conversation.messages.map((message) =>
          message.id === action.messageId
            ? {
                ...message,
                status: action.status,
                ...(action.durationMs !== undefined && message.meta
                  ? { meta: { ...message.meta, durationMs: action.durationMs } }
                  : {}),
              }
            : message,
        ),
      }));
    case "model/set":
      return { ...state, model: action.model };
    case "effort/set":
      return { ...state, effort: action.effort };
    default:
      return state;
  }
}
