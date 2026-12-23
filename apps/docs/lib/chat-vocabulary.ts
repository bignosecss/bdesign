/**
 * Content model for the AI chat motion vocabulary rendered on component docs.
 *
 * Each term names the published component that implements it; its card, live
 * demo and recording live on that component's docs page. The terms were
 * collected from the T3 Code thread “AI Chat UI 动画术语可视词典” and tightened
 * against bdesign's semantic roles. This file is data only so server
 * components, the client vocabulary grid and tests can import it.
 */

export type ChatCategoryId =
  "streaming" | "status" | "agents" | "loading" | "conversation" | "composer" | "errors" | "layout";

export type ChatCategory = {
  id: ChatCategoryId;
  label: string;
  zh: string;
};

export type ChatTerm = {
  id: string;
  term: string;
  aliases: string[];
  category: ChatCategoryId;
  zh: string;
  note: string;
  sayThis: string;
  impl: string;
  related: string[];
  buildWith: string[];
  /** Published component whose docs page owns this term's card and live demo. */
  component: string;
  /** Cards whose demo needs the full two-column width. */
  wide?: boolean;
};

export const chatCategories: ChatCategory[] = [
  { id: "streaming", label: "Streaming", zh: "流式文本" },
  { id: "status", label: "Status", zh: "等待与状态" },
  { id: "agents", label: "Agents", zh: "工具与代理" },
  { id: "loading", label: "Loading", zh: "加载占位" },
  { id: "conversation", label: "Conversation", zh: "对话阅读" },
  { id: "composer", label: "Composer", zh: "输入与发送" },
  { id: "errors", label: "Errors", zh: "失败与恢复" },
  { id: "layout", label: "Layout", zh: "布局与滚动" },
];

export const chatTerms: ChatTerm[] = [
  {
    id: "streaming-blur-in",
    component: "ChatStreamingText",
    term: "Streaming blur-in",
    aliases: ["block fade-in", "de-blur reveal"],
    category: "streaming",
    zh: "新插入的文本块先透明，再在 600ms 内淡入；块内继续增长的文字不再逐个做动画。",
    note: "T3 Code 的源码不是逐词 filter: blur：它给新插入的 markdown block 加 opacity 0→1、600ms ease-out 和 @starting-style。录屏里的“模糊”更多是半透明 + 视频压缩的观感。",
    sayThis:
      "Fade each newly inserted markdown block in over 600ms with @starting-style; keep opacity only and don't animate every token.",
    impl: "opacity 0→1 · 600ms ease-out · @starting-style · block-level · no filter",
    related: ["streaming-caret", "progressive-markdown", "typewriter"],
    buildWith: ["ChatStreamingText", "--motion-stream-in"],
  },
  {
    id: "streaming-caret",
    component: "ChatStreamingText",
    term: "Streaming caret",
    aliases: ["streaming cursor", "blink caret"],
    category: "streaming",
    zh: "文本末尾一枚闪烁的方块光标，生成结束才消失。",
    note: "比“三点”更有文本在场感。它只该出现在流式文本里，不该出现在按钮或标题上。",
    sayThis:
      "Keep a blinking block caret at the end of the text while the answer streams, and remove it when done.",
    impl: "motion.caret-blink · 8×16px · hide on done",
    related: ["streaming-blur-in", "typewriter"],
    buildWith: ["ChatStreamingText", "--motion-caret-blink"],
  },
  {
    id: "typewriter",
    component: "ChatStreamingText",
    term: "Typewriter effect",
    aliases: ["typewriter", "character reveal"],
    category: "streaming",
    zh: "固定节奏、逐字符显示；它是审美选择，不是加载状态。",
    note: "用户会等它“打完”，所以只适合短句、开场白或营销页；长回答会让人不耐烦。",
    sayThis: "Reveal the intro line with a typewriter at 45ms per character, with no blur.",
    impl: "motion.typewriter cadence · fixed cadence · steps(1) caret",
    related: ["streaming-caret", "streaming-blur-in"],
    buildWith: ["ChatStreamingText", "--motion-typewriter"],
  },
  {
    id: "progressive-markdown",
    component: "ChatStreamingText",
    term: "Progressive markdown",
    aliases: ["incremental markdown", "partial markdown"],
    category: "streaming",
    zh: "流式渲染 markdown，但在 token 边界才提交粗体、链接和代码。",
    note: "难点不是渲染，是半截语法：** 只到一半时整段会跳一下。只在安全边界提交。",
    sayThis:
      "Stream markdown progressively, but only commit bold and links at safe token boundaries.",
    impl: "incremental parse · commit on boundary · motion.markdown-flash",
    related: ["streaming-blur-in", "citation-chip"],
    buildWith: ["ChatStreamingText", "--motion-markdown-flash"],
  },
  {
    id: "shimmer-label",
    component: "ChatStatus",
    term: "Shimmer label",
    aliases: ["shimmer text", "thinking shimmer"],
    category: "status",
    zh: "一道高光扫过 “Thinking…”，表示模型正在工作。",
    note: "用状态词 + 扫光，而不是无限 spinner。文字本身在告诉你“在做什么”。",
    sayThis: "Show a ‘Thinking…’ label with a slow shimmer sweep instead of a spinner.",
    impl: "background-clip:text · narrow 200% sweep · motion.shimmer",
    related: ["phase-label", "typing-dots"],
    buildWith: ["ChatStatus", "--motion-shimmer"],
  },
  {
    id: "typing-dots",
    component: "ChatStatus",
    term: "Typing dots",
    aliases: ["thinking dots", "typing indicator"],
    category: "status",
    zh: "三个点依次上浮，最经典的“对方正在输入”。",
    note: "适合短等待和聊天感；长文本生成时，它会被 shimmer / ticker 取代。",
    sayThis: "Use three-dot typing dots for short waits, not for long generations.",
    impl: "3 × 6px dots · motion.typing-dots · 150ms stagger",
    related: ["shimmer-label", "status-ticker"],
    buildWith: ["ChatStatus", "--motion-typing-dots"],
  },
  {
    id: "status-ticker",
    component: "ChatStatus",
    term: "Status ticker",
    aliases: ["live elapsed timer", "status ticker"],
    category: "status",
    zh: "“Working 1s → 2s → 3s”，把等待变成有刻度的进度。",
    note: "每秒更新一次就够。完成时把进行时换成过去时 “Worked for 4s”，是一个很小的信任细节。",
    sayThis: "Show elapsed time as ‘Working 3s’, then switch to ‘Worked for 12s’ when it finishes.",
    impl: "900ms tick · tabular-nums · Working → Worked",
    related: ["phase-label", "tool-timeline"],
    buildWith: ["ChatStatus", "Dot"],
  },
  {
    id: "phase-label",
    component: "ChatStatus",
    term: "Phase label",
    aliases: ["phase status", "progress label"],
    category: "status",
    zh: "用一句短状态词说明当前阶段，而不是一个转圈。",
    note: "阶段名要短、具体、可验证：Searching、Reading 3 sources、Drafting。",
    sayThis:
      "Name the current phase — ‘Searching the web’, ‘Reading 3 sources’, ‘Drafting’ — instead of a generic spinner.",
    impl: "1.9s per phase · swap-out 280ms / swap-in 320ms · verb + object",
    related: ["status-ticker", "tool-timeline"],
    buildWith: ["ChatStatus", "Dot", "--motion-swap-out", "--motion-swap-in"],
  },
  {
    id: "tool-timeline",
    component: "ChatToolTimeline",
    term: "Tool-call timeline",
    aliases: ["activity rail", "agent timeline"],
    category: "agents",
    zh: "工具行沿竖线逐条出现：空心点 → 旋转弧 → 对勾。",
    note: "竖线是时间轴隐喻，stagger 由真实事件驱动而不是装饰。计数标签 “Running N tools” 让人知道规模。",
    sayThis: "Render each tool call on a vertical timeline: queued dot, spinning arc, checkmark.",
    impl: "event-driven stagger · 950ms/row · rail 1px · motion.spin",
    related: ["tool-call-card", "status-ticker", "crossfade-swap"],
    buildWith: ["ChatToolTimeline", "--motion-row-in", "--motion-spin"],
  },
  {
    id: "crossfade-swap",
    component: "ChatToolTimeline",
    term: "Crossfade swap",
    aliases: ["state swap", "dissolve"],
    category: "agents",
    zh: "旧阶段淡出，新阶段淡入，两者短暂重叠。",
    note: "用于“运行中 → 已完成”这类状态切换。退场要比入场快 20–30%，否则会觉得拖。",
    sayThis:
      "Crossfade the running tool list into the result card; make the exit faster than the enter.",
    impl: "exit 280ms ease-out · enter 320ms cubic-bezier(.32,.72,0,1) · opacity/translate",
    related: ["tool-call-card", "tool-timeline"],
    buildWith: ["ChatToolTimeline", "Card", "--motion-swap-out", "--motion-swap-in"],
  },
  {
    id: "tool-call-card",
    component: "ChatToolCall",
    term: "Tool-call card",
    aliases: ["function-call card", "tool card"],
    category: "agents",
    zh: "把一次工具调用收成一行卡片，点开才展开 input / output。",
    note: "比把 JSON 倒进对话里干净。折叠态给结论，展开态给证据。",
    sayThis:
      "Collapse each tool call into a one-line card that expands to show its input and output.",
    impl: "instant layout · opacity/translate motion.row-in · chevron rotate",
    related: ["tool-timeline", "approval-card"],
    buildWith: ["ChatToolCall", "Card"],
  },
  {
    id: "approval-card",
    component: "ChatApproval",
    term: "Approval card",
    aliases: ["permission card", "confirmation card"],
    category: "agents",
    zh: "需要人类授权的动作，用内联卡片问，不用 modal。",
    note: "保留上下文、明确后果、给出 Allow / Deny 两个对等选项。",
    sayThis: "Ask for permission with an inline approval card, not a blocking modal.",
    impl: "row-in motion · inline · two equal actions",
    related: ["tool-call-card", "error-retry"],
    buildWith: ["ChatApproval", "Button", "--motion-row-in"],
  },
  {
    id: "skeleton-shimmer",
    component: "Skeleton",
    term: "Skeleton + shimmer",
    aliases: ["skeleton screen", "content placeholder"],
    category: "loading",
    zh: "灰块占位 + 一道扫光，内容到达后交叉淡化。",
    note: "只适合结构已知的加载（列表、卡片）。AI 文本流通常不用 skeleton，因为长度和结构都未知。",
    sayThis: "Use a shimmering skeleton only for known structures, then crossfade to content.",
    impl: "300% gradient sweep · motion.skeleton · crossfade motion.swap-in",
    related: ["shimmer-label", "determinate-progress"],
    buildWith: ["Skeleton", "--motion-skeleton", "--motion-swap-in"],
  },
  {
    id: "determinate-progress",
    component: "Progress",
    term: "Determinate progress",
    aliases: ["progress ring", "determinate loader"],
    category: "loading",
    zh: "只有当进度真实可测量时，才用确定进度环 / 条。",
    note: "假进度条会透支信任；不确定时用 indeterminate spinner 或阶段词。",
    sayThis: "Show a determinate progress ring only when you can report real completion.",
    impl: "stroke-dashoffset · motion.state-change · tabular-nums",
    related: ["skeleton-shimmer", "phase-label"],
    buildWith: ["Progress", "--motion-state-change"],
  },
  {
    id: "citation-chip",
    component: "ChatCitation",
    term: "Citation chip",
    aliases: ["source chip", "citation pill"],
    category: "conversation",
    zh: "行内小胶囊标注来源，悬停展开来源卡片。",
    note: "阅读流不中断；脚注会把视线拉到页尾。hover card 从 chip 的位置长出来。",
    sayThis: "Use inline citation chips that open a source hover card on hover or focus.",
    impl: "full-radius pill · hover/focus card · motion.state-change · elevation-overlay",
    related: ["progressive-markdown", "message-actions"],
    buildWith: ["ChatCitation", "--motion-state-change", "--elevation-overlay"],
  },
  {
    id: "message-actions",
    component: "ChatMessage",
    term: "Message actions",
    aliases: ["hover actions", "message toolbar"],
    category: "conversation",
    zh: "复制、重试、反馈这些操作，悬停或聚焦时才出现。",
    note: "常驻会制造噪音；但出现时不能改变气泡高度，否则会抖。",
    sayThis: "Reveal copy, retry, and feedback actions on message hover and keyboard focus.",
    impl: "opacity/translate · motion.state-change · hover/focus · fixed row",
    related: ["citation-chip", "composer-states"],
    buildWith: ["ChatMessage", "Button", "--motion-state-change"],
  },
  {
    id: "message-minimap",
    component: "ChatMessageRail",
    term: "Message minimap",
    aliases: ["message rail", "conversation map", "timeline minimap"],
    category: "conversation",
    zh: "长对话左侧的 72px 迷你地图：每条用户消息一个 24×2px 刻度，悬停或键盘选择最近的刻度，右侧弹出预览卡。",
    note: "指针 Y 决定最近的刻度，刻度按距离缩成 1 / 0.667 / 0.417 / 0.333；整个轨道是一个 button，预览卡只是 aria-hidden 的视觉层，不抢焦点。pointer: coarse 时轨道隐藏，避免触摸误触。",
    sayThis:
      "Add a 72px message minimap where hovering or arrowing along the rail previews the nearest user message and clicking jumps to it.",
    impl: "nearest tick by pointer Y · scale 1/.667/.417/.333 · 150ms scale/opacity · preview 320px · click jump",
    related: ["message-actions", "stick-to-bottom", "citation-chip"],
    buildWith: ["ChatMessageRail", "--motion-state-change", "--elevation-overlay"],
  },
  {
    id: "composer-states",
    component: "ChatComposer",
    term: "Composer states",
    aliases: ["composer morph", "send/stop toggle"],
    category: "composer",
    zh: "附件 chip 与发送 / 停止按钮的形变，都要在 150ms 内完成。",
    note: "停止按钮必须和发送按钮同位置，用户才能“按住同一个地方”中止。",
    sayThis:
      "Morph the send button into a stop square while generating, and show attachments as removable chips.",
    impl: "morph motion.state-change · chip swap-in · Input body-md",
    related: ["message-actions", "stick-to-bottom"],
    buildWith: ["ChatComposer", "IconButton", "Chip", "Input", "--motion-state-change"],
  },
  {
    id: "error-retry",
    component: "ChatMessage",
    term: "Error + retry",
    aliases: ["inline retry", "partial failure"],
    category: "errors",
    zh: "失败时保留已生成的部分，给行内 Retry，而不是 toast 或清空重来。",
    note: "清空重来是最伤信任的处理；用户会失去已经读到的内容。",
    sayThis: "On failure, keep the partial answer and show an inline Retry instead of a toast.",
    impl: "motion.shake · inline retry · keep partial text",
    related: ["approval-card", "status-ticker"],
    buildWith: ["ChatMessage", "Button", "--motion-shake"],
  },
  {
    id: "push-drawer",
    component: "ChatArtifactPanel",
    term: "Push drawer",
    aliases: ["slide-over", "artifact panel", "FLIP layout"],
    category: "layout",
    zh: "面板从右侧推入，主列同时变窄、文字重新换行。",
    note: "叫 push 而不是 overlay，因为它挤压主内容、保留上下文。生产实现用 FLIP，别直接过渡 width。",
    sayThis:
      "Push the chat column narrower as the artifact panel slides in from the right; don’t overlay it.",
    impl: "translateX(100%)→0 · motion.panel · scoped View Transition · overflow clip",
    related: ["stick-to-bottom", "message-actions"],
    buildWith: ["ChatArtifactPanel", "Button", "--motion-panel"],
    wide: true,
  },
  {
    id: "stick-to-bottom",
    component: "ChatMessageList",
    term: "Stick to bottom",
    aliases: ["auto-scroll", "scroll anchoring", "follow output"],
    category: "layout",
    zh: "流式输出时贴住最新一行；用户向上滚就立刻放手。",
    note: "只在“接近底部”时粘住，否则就是 scroll hijacking。离开底部时给一个 Jump to latest。",
    sayThis:
      "Stick to the newest message while streaming, but stop if the user scrolls up and show a jump pill.",
    impl: "threshold 40px · scroll event · Jump to latest",
    related: ["push-drawer", "status-ticker"],
    buildWith: ["ChatMessageList", "Button"],
    wide: true,
  },
];

export function getChatTerm(id: string): ChatTerm | undefined {
  return chatTerms.find((term) => term.id === id);
}

/** Component names that own at least one vocabulary term, in mapping order. */
export const chatVocabularyComponents = [
  "ChatStreamingText",
  "ChatStatus",
  "ChatToolTimeline",
  "ChatToolCall",
  "ChatApproval",
  "Skeleton",
  "Progress",
  "ChatCitation",
  "ChatMessage",
  "ChatMessageRail",
  "ChatComposer",
  "ChatArtifactPanel",
  "ChatMessageList",
] as const;

/** Terms whose card and live demo render on the given component's docs page. */
export function chatTermsForComponent(component: string): ChatTerm[] {
  return chatTerms.filter((term) => term.component === component);
}

/** Docs slug for a component name, matching gen-registry's slugify. */
export function chatComponentSlug(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}
