import {
  Chat,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Sidebar,
  ToastProvider,
  TooltipProvider,
  useToast,
  type PromptInputAttachment,
  type PromptInputQueuedItem,
  ProgressiveBlur,
} from "@pterosaurscannotfly/bdesign-react";
import { useEffect, useReducer, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChatView } from "./components/chat-view";
import { DeleteConversationDialog } from "./components/delete-dialog";
import { Composer } from "./components/composer";
import { MenuIcon } from "./components/icons";
import { SearchDialog } from "./components/search-dialog";
import { SettingsDialog } from "./components/settings-dialog";
import { ConversationSidebar } from "./components/sidebar";
import { ConversationRail } from "./components/sidebar-rail";
import { createReply, replyToMeta } from "./data/mock-replies";
import { createSeedConversations } from "./data/seed";
import { getCopy, type Locale, type Theme } from "./i18n/messages";
import {
  applyLocale,
  applyTheme,
  initialLocale,
  initialSidebarOpen,
  initialSidebarWidth,
  initialTheme,
  isLocale,
  isTheme,
  isTrustedParentMessage,
  persistLocale,
  persistSidebarOpen,
  persistSidebarWidth,
  persistTheme,
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
} from "./model/preferences";
import { appReducer, createInitialState } from "./model/reducer";
import { streamText, type StreamHandle } from "./model/scheduler";
import { loadAppState, saveAppState } from "./model/storage";
import { createId, type ChatMessage, type Conversation } from "./model/types";

function parseCssTime(value: string, fallback: number): number {
  const trimmed = value.trim();
  if (trimmed.endsWith("ms")) return Number.parseFloat(trimmed);
  if (trimmed.endsWith("s")) return Number.parseFloat(trimmed) * 1000;
  const parsed = Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function deriveTitle(text: string, fallback: string): string {
  const collapsed = text.replace(/\s+/g, " ").trim();
  const title = collapsed || fallback;
  return title.length > 48 ? `${title.slice(0, 47)}…` : title;
}

function AppContent() {
  const toast = useToast();
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [state, dispatch] = useReducer(appReducer, undefined, () => {
    const stored = loadAppState();
    if (stored) return stored;
    return createInitialState(createSeedConversations(locale), {
      model: "chat",
      effort: "medium",
    });
  });
  const stateRef = useRef(state);
  stateRef.current = state;
  const localeRef = useRef(locale);
  localeRef.current = locale;

  const [composerValue, setComposerValue] = useState("");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([]);
  const [queued, setQueued] = useState<Record<string, PromptInputQueuedItem[]>>({});
  const queuedRef = useRef(queued);
  queuedRef.current = queued;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(initialSidebarOpen);
  const [sidebarWidth, setSidebarWidth] = useState(initialSidebarWidth);
  const appRootRef = useRef<HTMLDivElement>(null);
  const flipAnimationsRef = useRef(new Map<HTMLElement, Animation>());
  const focusTimerRef = useRef<number | undefined>(undefined);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | undefined>(undefined);
  const streamsRef = useRef(new Map<string, StreamHandle>());

  const copy = getCopy(locale);
  const activeConversation =
    state.conversations.find((conversation) => conversation.id === state.activeId) ?? null;
  const deleteTarget = state.conversations.find(
    (conversation) => conversation.id === deleteTargetId,
  );
  const deleteTargetTitle = deleteTarget ? deleteTarget.title : null;
  const generating =
    activeConversation?.messages.some((message) => message.status === "streaming") ?? false;
  const activeQueued = state.activeId ? (queued[state.activeId] ?? []) : [];

  useEffect(() => {
    const apply = () => applyTheme(theme);
    apply();
    if (theme !== "system" || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    applyLocale(locale);
    persistLocale(locale);
  }, [locale]);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    persistSidebarOpen(sidebarOpen);
  }, [sidebarOpen]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      if (event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (settingsOpen) return;
      setMobileNavOpen(false);
      setSearchOpen(true);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [settingsOpen]);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (!isTrustedParentMessage(event)) return;
      const data = event.data as { type?: unknown; theme?: unknown; locale?: unknown } | null;
      if (!data || typeof data !== "object") return;
      if (data.type === "bdesign-template-theme" && isTheme(data.theme)) setTheme(data.theme);
      if (data.type === "bdesign-template-locale" && isLocale(data.locale)) setLocale(data.locale);
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  useEffect(() => {
    if (window.parent === window) return;
    try {
      window.parent.postMessage(
        { type: "bdesign-template-ready", theme, locale },
        window.location.origin,
      );
    } catch {
      // Cross-origin embeds receive the initial query parameters instead.
    }
  }, [theme, locale]);

  useEffect(() => {
    document.title = activeConversation
      ? `${activeConversation.title} · ${copy.brand}`
      : `${copy.brand} — ${copy.brandTag}`;
  }, [activeConversation, copy.brand, copy.brandTag]);

  useEffect(
    () => () => {
      for (const handle of streamsRef.current.values()) handle.cancel();
      streamsRef.current.clear();
      window.clearTimeout(copyTimerRef.current);
      window.clearTimeout(focusTimerRef.current);
    },
    [],
  );

  function sendToConversation(
    conversationId: string,
    text: string,
    attachmentLabels: string[],
  ): void {
    const trimmed = text.trim();
    if (!trimmed && attachmentLabels.length === 0) return;
    const currentCopy = getCopy(localeRef.current);
    const userMessage: ChatMessage = {
      id: createId("user"),
      role: "user",
      text: trimmed,
      status: "complete",
      createdAt: Date.now(),
      ...(attachmentLabels.length > 0 ? { attachments: attachmentLabels } : {}),
    };
    dispatch({ type: "message/add", conversationId, message: userMessage });
    streamReply(conversationId, trimmed || currentCopy.attachments.sentLabel);
  }

  function streamReply(conversationId: string, prompt: string): void {
    const currentLocale = localeRef.current;
    const reply = createReply(prompt, currentLocale);
    const message: ChatMessage = {
      id: createId("assistant"),
      role: "assistant",
      text: "",
      status: "streaming",
      createdAt: Date.now(),
      meta: replyToMeta(reply, currentLocale),
    };
    dispatch({ type: "message/add", conversationId, message });
    const handle = streamText(
      reply.text,
      (chunk) => dispatch({ type: "message/append", conversationId, messageId: message.id, chunk }),
      () => {
        streamsRef.current.delete(message.id);
        dispatch({
          type: "message/finish",
          conversationId,
          messageId: message.id,
          status: "complete",
          durationMs: Math.max(1000, Date.now() - message.createdAt),
        });
        const next = queuedRef.current[conversationId]?.[0];
        if (!next) return;
        const remaining = queuedRef.current[conversationId]?.slice(1) ?? [];
        const nextQueued = { ...queuedRef.current, [conversationId]: remaining };
        queuedRef.current = nextQueued;
        setQueued(nextQueued);
        sendToConversation(
          conversationId,
          next.text,
          (next.attachments ?? []).map((attachment) => attachment.label),
        );
      },
    );
    streamsRef.current.set(message.id, handle);
  }

  function sendMessage(text: string, attachmentLabels: string[]): void {
    const trimmed = text.trim();
    if (!trimmed && attachmentLabels.length === 0) return;
    let conversationId = stateRef.current.activeId;
    if (!conversationId) {
      const now = Date.now();
      const conversation: Conversation = {
        id: createId("conversation"),
        title: deriveTitle(
          trimmed || attachmentLabels.join(", "),
          getCopy(localeRef.current).untitled,
        ),
        createdAt: now,
        updatedAt: now,
        messages: [],
      };
      dispatch({ type: "conversation/create", conversation });
      conversationId = conversation.id;
    }
    sendToConversation(conversationId, trimmed, attachmentLabels);
  }

  function submitComposer(): void {
    const trimmed = composerValue.trim();
    const labels = attachments.map((attachment) => attachment.label);
    if (!trimmed && labels.length === 0) return;
    setComposerValue("");
    setAttachments([]);
    sendMessage(trimmed, labels);
  }

  function sendSuggestion(prompt: string): void {
    sendMessage(prompt, []);
  }

  function stopGenerating(): void {
    const current = stateRef.current;
    const conversation = current.conversations.find((item) => item.id === current.activeId);
    if (!conversation) return;
    for (const message of conversation.messages) {
      if (message.status !== "streaming") continue;
      streamsRef.current.get(message.id)?.cancel();
      streamsRef.current.delete(message.id);
      dispatch({
        type: "message/finish",
        conversationId: conversation.id,
        messageId: message.id,
        status: "complete",
      });
    }
  }

  function regenerate(): void {
    const current = stateRef.current;
    const conversation = current.conversations.find((item) => item.id === current.activeId);
    if (!conversation) return;
    const last = conversation.messages[conversation.messages.length - 1];
    if (!last || last.role !== "assistant" || last.status === "streaming") return;
    const lastUser = [...conversation.messages].reverse().find((item) => item.role === "user");
    if (!lastUser) return;
    const prompt = lastUser.text || getCopy(localeRef.current).attachments.sentLabel;
    dispatch({ type: "message/remove", conversationId: conversation.id, messageId: last.id });
    streamReply(conversation.id, prompt);
  }

  function attachMockFile(): void {
    const names = getCopy(localeRef.current).attachments.names;
    const available = names.find((name) => !attachments.some((item) => item.label === name));
    if (!available) return;
    setAttachments((current) => [...current, { id: createId("attachment"), label: available }]);
  }

  function queueDraft(): void {
    const conversationId = stateRef.current.activeId;
    if (!conversationId) return;
    const trimmed = composerValue.trim();
    if (!trimmed && attachments.length === 0) return;
    const item: PromptInputQueuedItem = {
      id: createId("queued"),
      text: trimmed,
      ...(attachments.length > 0 ? { attachments } : {}),
    };
    const next = {
      ...queuedRef.current,
      [conversationId]: [...(queuedRef.current[conversationId] ?? []), item],
    };
    queuedRef.current = next;
    setQueued(next);
    setComposerValue("");
    setAttachments([]);
  }

  function removeQueuedItem(id: string): void {
    const conversationId = stateRef.current.activeId;
    if (!conversationId) return;
    const next = {
      ...queuedRef.current,
      [conversationId]: (queuedRef.current[conversationId] ?? []).filter((item) => item.id !== id),
    };
    queuedRef.current = next;
    setQueued(next);
  }

  function editQueuedItem(id: string): void {
    const conversationId = stateRef.current.activeId;
    if (!conversationId) return;
    const item = (queuedRef.current[conversationId] ?? []).find((entry) => entry.id === id);
    if (!item) return;
    removeQueuedItem(id);
    setComposerValue(item.text);
    setAttachments(item.attachments ?? []);
  }

  function selectConversation(id: string): void {
    dispatch({ type: "conversation/select", id });
    setMobileNavOpen(false);
  }

  function newChat(): void {
    dispatch({ type: "conversation/select", id: null });
    setComposerValue("");
    setAttachments([]);
    setMobileNavOpen(false);
  }

  function renameConversation(id: string, title: string): void {
    dispatch({ type: "conversation/rename", id, title });
  }

  function deleteConversation(id: string): void {
    const conversation = stateRef.current.conversations.find((item) => item.id === id);
    for (const message of conversation?.messages ?? []) {
      if (message.status !== "streaming") continue;
      streamsRef.current.get(message.id)?.cancel();
      streamsRef.current.delete(message.id);
    }
    if (queuedRef.current[id]) {
      const nextQueued = { ...queuedRef.current };
      delete nextQueued[id];
      queuedRef.current = nextQueued;
      setQueued(nextQueued);
    }
    dispatch({ type: "conversation/delete", id });
    if (conversation) {
      toast.add({ title: copy.deleteToast(conversation.title) });
    }
  }

  function requestDelete(id: string): void {
    window.clearTimeout(focusTimerRef.current);
    setMobileNavOpen(false);
    setDeleteTargetId(id);
  }

  function confirmDelete(): void {
    if (!deleteTargetId) return;
    deleteConversation(deleteTargetId);
    setDeleteTargetId(null);
  }

  function resetDemo(): void {
    for (const handle of streamsRef.current.values()) handle.cancel();
    streamsRef.current.clear();
    const current = stateRef.current;
    dispatch({
      type: "state/replace",
      state: createInitialState(createSeedConversations(localeRef.current), {
        model: current.model,
        effort: current.effort,
      }),
    });
    queuedRef.current = {};
    setQueued({});
    setComposerValue("");
    setAttachments([]);
    setMobileNavOpen(false);
    setCopiedMessageId(null);
    toast.add({ title: copy.resetToast });
  }

  async function copyMessage(message: ChatMessage): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(message.text);
      setCopiedMessageId(message.id);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedMessageId(null), 2000);
    } catch {
      toast.add({ title: copy.copyFailedToast });
    }
  }

  function changeTheme(next: Theme): void {
    setTheme(next);
    persistTheme(next);
  }

  function openSearch(): void {
    window.clearTimeout(focusTimerRef.current);
    setMobileNavOpen(false);
    setSearchOpen(true);
  }

  function openSettings(): void {
    window.clearTimeout(focusTimerRef.current);
    setMobileNavOpen(false);
    setSettingsOpen(true);
  }

  function toggleSidebar(): void {
    const root = appRootRef.current;
    const next = !sidebarOpen;
    const before = new Map<HTMLElement, DOMRect>();
    if (root) {
      for (const el of root.querySelectorAll<HTMLElement>("[data-template-flip]")) {
        before.set(el, el.getBoundingClientRect());
      }
    }
    const activeAnimations = flipAnimationsRef.current;
    for (const animation of activeAnimations.values()) animation.cancel();
    activeAnimations.clear();

    flushSync(() => setSidebarOpen(next));

    if (!root) return;
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const computed = getComputedStyle(root);
    const stateDuration = parseCssTime(
      computed.getPropertyValue("--motion-state-change-duration"),
      150,
    );
    window.clearTimeout(focusTimerRef.current);
    focusTimerRef.current = window.setTimeout(
      () => {
        const selector = next ? "[data-sidebar-collapse]" : "[data-sidebar-expand]";
        const target = root.querySelector<HTMLElement>(selector);
        if (!target || document.activeElement === target) return;
        const active = document.activeElement;
        const orphaned =
          !active ||
          active === document.body ||
          active === root ||
          (active instanceof HTMLElement &&
            active.closest('[inert], [aria-hidden="true"]') !== null);
        if (orphaned) target.focus({ preventScroll: true });
      },
      reduced ? 0 : stateDuration + 20,
    );
    if (reduced) return;

    const duration = parseCssTime(computed.getPropertyValue("--motion-panel-duration"), 380);
    const easing =
      computed.getPropertyValue("--motion-panel-timing-function").trim() ||
      "cubic-bezier(0.32, 0.72, 0, 1)";

    for (const el of root.querySelectorAll<HTMLElement>("[data-template-flip]")) {
      const oldRect = before.get(el);
      if (!oldRect) continue;
      const newRect = el.getBoundingClientRect();
      const center = el.dataset.templateFlip === "center";
      const dx = center
        ? oldRect.left + oldRect.width / 2 - (newRect.left + newRect.width / 2)
        : oldRect.left - newRect.left;
      if (Math.abs(dx) < 0.5) continue;
      const animation = el.animate([{ translate: `${dx}px 0` }, { translate: "0 0" }], {
        duration,
        easing,
      });
      activeAnimations.set(el, animation);
      animation.addEventListener(
        "finish",
        () => {
          activeAnimations.delete(el);
        },
        { once: true },
      );
    }
  }

  const sidebarProps = {
    copy,
    conversations: state.conversations,
    activeId: state.activeId,
    onSelect: selectConversation,
    onNewChat: newChat,
    onSearch: openSearch,
    onRename: renameConversation,
    onDelete: requestDelete,
    onOpenSettings: openSettings,
    onCollapse: toggleSidebar,
  };

  return (
    <>
      <Sidebar
        ref={appRootRef}
        open={sidebarOpen}
        width={sidebarWidth}
        collapsedWidth={SIDEBAR_COLLAPSED_WIDTH}
        minWidth={SIDEBAR_MIN_WIDTH}
        maxWidth={SIDEBAR_MAX_WIDTH}
        defaultWidth={SIDEBAR_DEFAULT_WIDTH}
        onWidthChange={setSidebarWidth}
        onWidthCommit={persistSidebarWidth}
        resizeLabel={copy.resizeSidebar}
        className="template-app"
        panel={<ConversationSidebar {...sidebarProps} onCollapse={toggleSidebar} />}
        rail={
          <ConversationRail
            copy={copy}
            onExpandSidebar={toggleSidebar}
            onNewChat={newChat}
            onSearch={openSearch}
            onOpenSettings={openSettings}
          />
        }
      >
        <div className="template-chat relative flex min-h-0 min-w-0 flex-1 flex-col bg-surface-page">
          <ProgressiveBlur />
          <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-14 items-center gap-3 px-2 sm:px-4">
            <IconButton
              label={copy.mobileNav}
              variant="ghost"
              size="sm"
              className="pointer-events-auto md:hidden"
              onClick={() => setMobileNavOpen(true)}
            >
              <MenuIcon />
            </IconButton>
            <h1
              data-template-flip=""
              className="min-w-0 truncate px-1 text-label-md text-content-primary"
            >
              {activeConversation?.title ?? copy.untitled}
            </h1>
          </header>

          <main className="flex min-h-0 min-w-0 flex-1 flex-col">
            <Chat
              data-template-flip="center"
              className="min-h-0 flex-1"
              composerPlacement="overlay"
              composer={
                <Composer
                  copy={copy}
                  value={composerValue}
                  onValueChange={setComposerValue}
                  attachments={attachments}
                  onRemoveAttachment={(id) =>
                    setAttachments((current) => current.filter((item) => item.id !== id))
                  }
                  onAttach={attachMockFile}
                  onSubmit={submitComposer}
                  onStop={stopGenerating}
                  generating={generating}
                  queued={activeQueued}
                  onQueueAdd={queueDraft}
                  onQueueEdit={editQueuedItem}
                  onQueueRemove={removeQueuedItem}
                  model={state.model}
                  effort={state.effort}
                  onModelChange={(model) => dispatch({ type: "model/set", model })}
                  onEffortChange={(effort) => dispatch({ type: "effort/set", effort })}
                />
              }
            >
              <ChatView
                key={activeConversation?.id ?? "empty"}
                copy={copy}
                messages={activeConversation?.messages ?? []}
                generating={generating}
                copiedMessageId={copiedMessageId}
                onSuggestion={sendSuggestion}
                onCopy={(message) => void copyMessage(message)}
                onRegenerate={regenerate}
              />
            </Chat>
          </main>
        </div>
      </Sidebar>

      <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <DialogContent className="h-[min(36rem,85dvh)] w-[min(20rem,calc(100vw-1.5rem))] overflow-hidden p-0">
          <DialogTitle className="sr-only">{copy.conversations}</DialogTitle>
          <ConversationSidebar {...sidebarProps} onClose={() => setMobileNavOpen(false)} />
        </DialogContent>
      </Dialog>

      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        conversations={state.conversations}
        locale={locale}
        copy={copy}
        onSelect={selectConversation}
      />

      <DeleteConversationDialog
        open={deleteTargetTitle !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
        copy={copy}
        title={deleteTargetTitle ?? ""}
        onConfirm={confirmDelete}
      />

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        copy={copy}
        theme={theme}
        onThemeChange={changeTheme}
        locale={locale}
        onLocaleChange={setLocale}
        onReset={resetDemo}
      />
    </>
  );
}

export function App() {
  return (
    <ToastProvider>
      <TooltipProvider>
        <AppContent />
      </TooltipProvider>
    </ToastProvider>
  );
}
